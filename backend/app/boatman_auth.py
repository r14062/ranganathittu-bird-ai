
"""Authentication helpers for Boatman Connect."""
import base64
import hashlib
import hmac
import json
import os
import secrets
import time

PBKDF2_ITERATIONS = 310_000
TOKEN_LIFETIME = 8 * 60 * 60


def hash_password(password: str) -> str:
    if len(password) < 12:
        raise ValueError("Password must contain at least 12 characters.")

    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt,
        PBKDF2_ITERATIONS
    )
    return (
        f"pbkdf2_sha256${PBKDF2_ITERATIONS}$"
        f"{base64.urlsafe_b64encode(salt).decode()}$"
        f"{base64.urlsafe_b64encode(digest).decode()}"
    )


def verify_password(password: str, stored: str) -> bool:
    try:
        algorithm, iterations, salt, expected = stored.split("$")
        if algorithm != "pbkdf2_sha256":
            return False

        salt_bytes = base64.urlsafe_b64decode(salt)
        expected_bytes = base64.urlsafe_b64decode(expected)
        actual = hashlib.pbkdf2_hmac(
            "sha256", password.encode("utf-8"),
            salt_bytes, int(iterations)
        )
        return hmac.compare_digest(actual, expected_bytes)
    except (ValueError, TypeError):
        return False


def _secret() -> bytes:
    value = os.getenv("BOATMAN_SECRET")
    if not value or len(value) < 32:
        raise RuntimeError(
            "Set BOATMAN_SECRET to a random secret of at least 32 characters."
        )
    return value.encode("utf-8")


def create_token(user_id: int) -> str:
    payload = {
        "uid": user_id,
        "exp": int(time.time()) + TOKEN_LIFETIME
    }
    body = base64.urlsafe_b64encode(
        json.dumps(payload, separators=(",", ":")).encode()
    ).decode().rstrip("=")

    signature = hmac.new(
        _secret(), body.encode(), hashlib.sha256
    ).digest()

    sig = base64.urlsafe_b64encode(signature).decode().rstrip("=")
    return f"{body}.{sig}"


def read_token(token: str) -> int | None:
    try:
        body, supplied_sig = token.split(".")
        expected_sig = base64.urlsafe_b64encode(
            hmac.new(_secret(), body.encode(), hashlib.sha256).digest()
        ).decode().rstrip("=")

        if not hmac.compare_digest(supplied_sig, expected_sig):
            return None

        payload = json.loads(
            base64.urlsafe_b64decode(body + "=" * (-len(body) % 4))
        )
        if int(payload["exp"]) < int(time.time()):
            return None

        return int(payload["uid"])
    except (ValueError, TypeError, KeyError, RuntimeError):
        return None

