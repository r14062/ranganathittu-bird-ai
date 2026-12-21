
"""Private Boatman Connect API."""

import os
import time
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field

from . import db
from .boatman_auth import (
    hash_password,
    verify_password,
    create_token,
    hash_token,
    token_expiry,
    create_csrf_token,
    verify_csrf_token,
)

router = APIRouter(prefix="/api/boatman", tags=["Boatman Connect"])


# -------------------- Request models --------------------

class LoginInput(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=12, max_length=200)


class CreateUserInput(BaseModel):
    username: str = Field(
        min_length=3,
        max_length=50,
        pattern=r"^[a-zA-Z0-9_.-]+$"
    )
    display_name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=12, max_length=200)
    role: str


class MessageInput(BaseModel):
    recipient_id: int
    message: str = Field(min_length=1, max_length=2000)


class AlertInput(BaseModel):
    message: str = Field(min_length=3, max_length=1000)


# -------------------- Cookie settings --------------------

def cookie_secure() -> bool:
    return os.getenv("BOATMAN_COOKIE_SECURE", "true").lower() == "true"


# -------------------- Security checks --------------------

def require_same_origin(request: Request):
    """Check that a login request came from this website."""

    origin = request.headers.get("origin")

    if not origin:
        raise HTTPException(403, "Invalid request origin.")

    parsed = urlsplit(origin)

    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(403, "Invalid request origin.")

    # Proxies may expose the public host through either header.
    possible_hosts = []

    for header_name in ("host", "x-forwarded-host"):
        value = request.headers.get(header_name, "")
        if value:
            possible_hosts.extend(
                part.strip().lower()
                for part in value.split(",")
                if part.strip()
            )

    if parsed.netloc.lower() not in possible_hosts:
        raise HTTPException(403, "Invalid request origin.")

    return True


def current_user(request: Request):
    token = request.cookies.get("boatman_session")

    if not token:
        raise HTTPException(401, "Please log in.")

    with db.connect() as con:
        session = con.execute(
            """
            SELECT s.user_id
            FROM boatman_sessions s
            JOIN boatman_users u ON u.id = s.user_id
            WHERE s.token_hash = ?
              AND s.expires_at > ?
              AND u.is_active = 1
            """,
            (hash_token(token), time.time())
        ).fetchone()

        if not session:
            raise HTTPException(
                401,
                "Session expired. Please log in again."
            )

        user = con.execute(
            """
            SELECT id, username, display_name, role, is_active
            FROM boatman_users
            WHERE id = ?
            """,
            (session["user_id"],)
        ).fetchone()

    if not user:
        raise HTTPException(401, "Account unavailable.")

    return dict(user)


def require_csrf(request: Request):
    """Validate CSRF token for authenticated state-changing requests."""

    session_token = request.cookies.get("boatman_session")
    supplied_token = request.headers.get("X-CSRF-Token", "")

    if not session_token or not verify_csrf_token(
        session_token,
        supplied_token
    ):
        raise HTTPException(403, "CSRF validation failed.")

    return True


def require_admin(user=Depends(current_user)):
    if user["role"] != "admin":
        raise HTTPException(403, "Administrator access required.")

    return user


# -------------------- First administrator --------------------

def init_admin():
    """Create the first administrator from private environment variables."""

    username = os.getenv("BOATMAN_ADMIN_USERNAME", "").strip()
    password = os.getenv("BOATMAN_ADMIN_PASSWORD", "")

    with db.connect() as con:
        count = con.execute(
            "SELECT COUNT(*) FROM boatman_users WHERE role = 'admin'"
        ).fetchone()[0]

        # Do not create another administrator if one already exists.
        if count:
            return

        if not username or len(password) < 12:
            raise RuntimeError(
                "Set BOATMAN_ADMIN_USERNAME and a strong "
                "BOATMAN_ADMIN_PASSWORD before starting the application."
            )

        con.execute(
            """
            INSERT INTO boatman_users
            (username, display_name, password_hash, role, created_at)
            VALUES (?, ?, ?, 'admin', ?)
            """,
            (
                username,
                "Sanctuary Administrator",
                hash_password(password),
                time.time()
            )
        )


# -------------------- Login --------------------

@router.post("/login")
def login(
    data: LoginInput,
    response: Response,
    origin_check=Depends(require_same_origin)
):
    username = data.username.strip()

    with db.connect() as con:
        user = con.execute(
            """
            SELECT *
            FROM boatman_users
            WHERE username = ?
            """,
            (username,)
        ).fetchone()

        if (
            not user
            or not user["is_active"]
            or not verify_password(
                data.password,
                user["password_hash"]
            )
        ):
            raise HTTPException(
                401,
                "Invalid username or password."
            )

        # Remove expired sessions.
        con.execute(
            "DELETE FROM boatman_sessions WHERE expires_at <= ?",
            (time.time(),)
        )

        # Invalidate older sessions for this account.
        con.execute(
            "DELETE FROM boatman_sessions WHERE user_id = ?",
            (user["id"],)
        )

        token = create_token()
        expiry = token_expiry()

        con.execute(
            """
            INSERT INTO boatman_sessions
            (user_id, token_hash, expires_at, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (
                user["id"],
                hash_token(token),
                expiry,
                time.time()
            )
        )

    response.set_cookie(
        key="boatman_session",
        value=token,
        httponly=True,
        secure=cookie_secure(),
        samesite="strict",
        max_age=8 * 60 * 60,
        path="/api/boatman"
    )

    return {
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "username": user["username"],
            "display_name": user["display_name"],
            "role": user["role"]
        }
    }


# -------------------- Logout --------------------

@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    csrf=Depends(require_csrf)
):
    token = request.cookies.get("boatman_session")

    if token:
        with db.connect() as con:
            con.execute(
                """
                DELETE FROM boatman_sessions
                WHERE token_hash = ?
                """,
                (hash_token(token),)
            )

    response.delete_cookie(
        key="boatman_session",
        path="/api/boatman",
        httponly=True,
        secure=cookie_secure(),
        samesite="strict"
    )

    return {"message": "Logged out"}


# -------------------- Current user and CSRF token --------------------

@router.get("/me")
def me(user=Depends(current_user)):
    return {
        "id": user["id"],
        "username": user["username"],
        "display_name": user["display_name"],
        "role": user["role"]
    }


@router.get("/csrf")
def get_csrf_token(
    request: Request,
    user=Depends(current_user)
):
    token = request.cookies.get("boatman_session")

    return {
        "csrf_token": create_csrf_token(token)
    }


# -------------------- Account management --------------------

@router.post("/users")
def create_user(
    data: CreateUserInput,
    admin=Depends(require_admin),
    csrf=Depends(require_csrf)
):
    if data.role not in ("boatman", "staff"):
        raise HTTPException(
            400,
            "Role must be boatman or staff."
        )

    username = data.username.strip()
    display_name = data.display_name.strip()

    try:
        with db.connect() as con:
            cur = con.execute(
                """
                INSERT INTO boatman_users
                (username, display_name, password_hash, role, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    username,
                    display_name,
                    hash_password(data.password),
                    data.role,
                    time.time()
                )
            )

            new_id = cur.lastrowid

    except Exception as exc:
        if "UNIQUE constraint failed" in str(exc):
            raise HTTPException(
                409,
                "Username already exists."
            )
        raise

    return {
        "id": new_id,
        "message": "Account created."
    }


@router.get("/users")
def list_users(admin=Depends(require_admin)):
    with db.connect() as con:
        rows = con.execute(
            """
            SELECT id, username, display_name, role, is_active
            FROM boatman_users
            ORDER BY display_name
            """
        ).fetchall()

    return [dict(row) for row in rows]


# -------------------- Private messages --------------------

@router.get("/messages")
def get_messages(user=Depends(current_user)):
    with db.connect() as con:
        # Mark messages addressed to this user as read.
        con.execute(
            """
            UPDATE boatman_messages
            SET read_at = ?
            WHERE recipient_id = ?
              AND read_at IS NULL
            """,
            (time.time(), user["id"])
        )

        rows = con.execute(
            """
            SELECT
                m.id,
                m.sender_id,
                m.recipient_id,
                m.message,
                m.created_at,
                m.read_at,
                sender.display_name AS sender_name,
                recipient.display_name AS recipient_name
            FROM boatman_messages m
            JOIN boatman_users sender
              ON sender.id = m.sender_id
            JOIN boatman_users recipient
              ON recipient.id = m.recipient_id
            WHERE m.sender_id = ?
               OR m.recipient_id = ?
            ORDER BY m.created_at DESC
            LIMIT 100
            """,
            (user["id"], user["id"])
        ).fetchall()

    return [dict(row) for row in rows]


@router.post("/messages")
def send_message(
    data: MessageInput,
    user=Depends(current_user),
    csrf=Depends(require_csrf)
):
    message = data.message.strip()

    if not message:
        raise HTTPException(400, "Message cannot be empty.")

    if data.recipient_id == user["id"]:
        raise HTTPException(
            400,
            "You cannot message yourself."
        )

    with db.connect() as con:
        recipient = con.execute(
            """
            SELECT id, is_active
            FROM boatman_users
            WHERE id = ?
            """,
            (data.recipient_id,)
        ).fetchone()

        if not recipient or not recipient["is_active"]:
            raise HTTPException(
                404,
                "Recipient not found."
            )

        cur = con.execute(
            """
            INSERT INTO boatman_messages
            (sender_id, recipient_id, message, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (
                user["id"],
                data.recipient_id,
                message,
                time.time()
            )
        )

    return {
        "id": cur.lastrowid,
        "message": "Message sent."
    }


# -------------------- Sanctuary alerts --------------------

@router.post("/alerts")
def send_alert(
    data: AlertInput,
    user=Depends(current_user),
    csrf=Depends(require_csrf)
):
    message = data.message.strip()

    if not message:
        raise HTTPException(400, "Alert cannot be empty.")

    with db.connect() as con:
        cur = con.execute(
            """
            INSERT INTO boatman_alerts
            (sender_id, message, severity, created_at)
            VALUES (?, ?, 'urgent', ?)
            """,
            (
                user["id"],
                message,
                time.time()
            )
        )

    return {
        "id": cur.lastrowid,
        "message": (
            "Alert recorded. Delivery to other users "
            "is not confirmed."
        )
    }


@router.get("/alerts")
def get_alerts(user=Depends(current_user)):
    with db.connect() as con:
        rows = con.execute(
            """
            SELECT
                a.id,
                a.sender_id,
                a.message,
                a.severity,
                a.created_at,
                u.display_name AS sender_name,
                ack.acknowledged_at
            FROM boatman_alerts a
            JOIN boatman_users u
              ON u.id = a.sender_id
            LEFT JOIN boatman_alert_acknowledgements ack
              ON ack.alert_id = a.id
             AND ack.user_id = ?
            ORDER BY a.created_at DESC
            LIMIT 100
            """,
            (user["id"],)
        ).fetchall()

    return [dict(row) for row in rows]


@router.post("/alerts/{alert_id}/acknowledge")
def acknowledge_alert(
    alert_id: int,
    user=Depends(current_user),
    csrf=Depends(require_csrf)
):
    with db.connect() as con:
        alert = con.execute(
            """
            SELECT id
            FROM boatman_alerts
            WHERE id = ?
            """,
            (alert_id,)
        ).fetchone()

        if not alert:
            raise HTTPException(
                404,
                "Alert not found."
            )

        con.execute(
            """
            INSERT OR IGNORE INTO boatman_alert_acknowledgements
            (alert_id, user_id, acknowledged_at)
            VALUES (?, ?, ?)
            """,
            (
                alert_id,
                user["id"],
                time.time()
            )
        )

    return {"message": "Alert acknowledged."}

