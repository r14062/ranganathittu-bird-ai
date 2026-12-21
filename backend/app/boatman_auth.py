
"""Authentication and session helpers for Boatman Connect."""

import base64
import hashlib
import hmac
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
        "sha256",
        password.encode("utf-8"),
        salt,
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

        iterations = int(iterations)

        # Reject unreasonable iteration counts from malformed database data.
        if not 100_000 <= iterations <= 1_000_000:
            return False

        salt_bytes = base64.urlsafe_b64decode(salt)
        expected_bytes = base64.urlsafe_b64decode(expected)

        actual = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt_bytes,
            iterations
        )

        return hmac.compare_digest(actual, expected_bytes)

    except (ValueError, TypeError):
        return False


def create_token() -> str:
    """Create a random opaque session token."""
    return secrets.token_urlsafe(48)


def hash_token(token: str) -> str:
    """Store only a SHA-256 digest of the session token."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def token_expiry() -> float:
    return time.time() + TOKEN_LIFETIME


def create_csrf_token(session_token: str) -> str:
    """Create a CSRF token bound to the current session."""
    return hmac.new(
        session_token.encode("utf-8"),
        b"boatman-csrf-v1",
        hashlib.sha256
    ).hexdigest()


def verify_csrf_token(
    session_token: str,
    supplied_token: str
) -> bool:
    if not supplied_token:
        return False

    expected = create_csrf_token(session_token)

    return hmac.compare_digest(expected, supplied_token)
