
"""Private Boatman Connect API."""

import os
import time
from urllib.parse import urlparse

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


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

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


class ResetPasswordInput(BaseModel):
    password: str = Field(min_length=12, max_length=200)


class MessageInput(BaseModel):
    recipient_id: int
    message: str = Field(min_length=1, max_length=2000)


class AlertInput(BaseModel):
    message: str = Field(min_length=3, max_length=1000)


# --------------------------------------------------
# COOKIE SETTINGS
# --------------------------------------------------

def cookie_secure() -> bool:
    return os.getenv("BOATMAN_COOKIE_SECURE", "true").lower() == "true"


# --------------------------------------------------
# SAME-ORIGIN SECURITY
# --------------------------------------------------

def require_same_origin(request: Request):
    """Reject requests from a different browser origin."""

    origin = request.headers.get("origin")
    host = request.headers.get("host")
    forwarded_host = request.headers.get("x-forwarded-host")

    if not origin:
        raise HTTPException(403, "Missing request origin.")

    origin_host = urlparse(origin).netloc.lower()
    allowed_hosts = set()

    if host:
        allowed_hosts.add(host.lower())

    if forwarded_host:
        allowed_hosts.add(
            forwarded_host.split(",")[0].strip().lower()
        )

    if origin_host not in allowed_hosts:
        raise HTTPException(403, "Invalid request origin.")

    return True


# --------------------------------------------------
# CSRF SECURITY
# --------------------------------------------------

def require_csrf(request: Request):
    """Validate CSRF token for state-changing requests."""

    session_token = request.cookies.get("boatman_session")
    supplied_token = request.headers.get("X-CSRF-Token", "")

    if not session_token or not verify_csrf_token(
        session_token,
        supplied_token
    ):
        raise HTTPException(403, "CSRF validation failed.")

    return True


# --------------------------------------------------
# AUTHENTICATION
# --------------------------------------------------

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
                "Session expired. Please log in."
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


def require_admin(user=Depends(current_user)):
    if user["role"] != "admin":
        raise HTTPException(
            403,
            "Administrator access required."
        )

    return user


# --------------------------------------------------
# INITIAL ADMINISTRATOR
# --------------------------------------------------

def init_admin():
    """Create the first administrator from private environment variables."""

    username = os.getenv("BOATMAN_ADMIN_USERNAME", "").strip()
    password = os.getenv("BOATMAN_ADMIN_PASSWORD", "")

    with db.connect() as con:
        count = con.execute(
            "SELECT COUNT(*) FROM boatman_users WHERE role = 'admin'"
        ).fetchone()[0]

        if count:
            return

        if not username or len(password) < 12:
            raise RuntimeError(
                "Set BOATMAN_ADMIN_USERNAME and "
                "BOATMAN_ADMIN_PASSWORD before starting Boatman Connect."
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


# --------------------------------------------------
# LOGIN
# --------------------------------------------------

@router.post("/login")
def login(
    data: LoginInput,
    response: Response,
    origin_check=Depends(require_same_origin)
):
    with db.connect() as con:
        user = con.execute(
            "SELECT * FROM boatman_users WHERE username = ?",
            (data.username.strip(),)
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

        con.execute(
            """
            DELETE FROM boatman_sessions
            WHERE user_id = ? OR expires_at <= ?
            """,
            (user["id"], time.time())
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


# --------------------------------------------------
# LOGOUT
# --------------------------------------------------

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
        "boatman_session",
        path="/api/boatman",
        httponly=True,
        secure=cookie_secure(),
        samesite="strict"
    )

    return {"message": "Logged out"}


# --------------------------------------------------
# CURRENT USER
# --------------------------------------------------

@router.get("/me")
def me(user=Depends(current_user)):
    return {
        "id": user["id"],
        "username": user["username"],
        "display_name": user["display_name"],
        "role": user["role"]
    }


# --------------------------------------------------
# CSRF TOKEN
# --------------------------------------------------

@router.get("/csrf")
def get_csrf_token(
    request: Request,
    user=Depends(current_user)
):
    token = request.cookies.get("boatman_session")

    return {
        "csrf_token": create_csrf_token(token)
    }


# --------------------------------------------------
# ADMIN: CREATE USER
# --------------------------------------------------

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

    try:
        with db.connect() as con:
            cur = con.execute(
                """
                INSERT INTO boatman_users
                (username, display_name, password_hash, role, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    data.username.strip(),
                    data.display_name.strip(),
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


# --------------------------------------------------
# ADMIN: LIST USERS
# --------------------------------------------------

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


# --------------------------------------------------
# ADMIN: RESET USER PASSWORD
# --------------------------------------------------

@router.post("/users/{user_id}/reset-password")
def reset_user_password(
    user_id: int,
    data: ResetPasswordInput,
    admin=Depends(require_admin),
    csrf=Depends(require_csrf)
):
    with db.connect() as con:
        target = con.execute(
            """
            SELECT id, role
            FROM boatman_users
            WHERE id = ?
            """,
            (user_id,)
        ).fetchone()

        if not target:
            raise HTTPException(404, "Account not found.")

        if target["role"] not in ("boatman", "staff"):
            raise HTTPException(
                403,
                "Only boatman and staff passwords can be reset here."
            )

        con.execute(
            """
            UPDATE boatman_users
            SET password_hash = ?
            WHERE id = ?
            """,
            (hash_password(data.password), user_id)
        )

        # Invalidate existing sessions for the target account.
        con.execute(
            "DELETE FROM boatman_sessions WHERE user_id = ?",
            (user_id,)
        )

    return {
        "message": (
            "Password reset successfully. "
            "The user must log in again."
        )
    }


# --------------------------------------------------
# MESSAGES: RETRIEVE MESSAGES
# --------------------------------------------------

@router.get("/messages")
def get_messages(user=Depends(current_user)):
    with db.connect() as con:
        rows = con.execute(
            """
            SELECT
                m.id,
                m.sender_id,
                m.recipient_id,
                m.message,
                m.created_at,
                m.read_at,
                u.display_name AS sender_name
            FROM boatman_messages m
            JOIN boatman_users u ON u.id = m.sender_id
            WHERE m.sender_id = ? OR m.recipient_id = ?
            ORDER BY m.created_at DESC
            LIMIT 100
            """,
            (user["id"], user["id"])
        ).fetchall()

        con.execute(
            """
            UPDATE boatman_messages
            SET read_at = ?
            WHERE recipient_id = ? AND read_at IS NULL
            """,
            (time.time(), user["id"])
        )

    return [dict(row) for row in rows]


# --------------------------------------------------
# MESSAGES: SEND MESSAGE
# --------------------------------------------------

@router.post("/messages")
def send_message(
    data: MessageInput,
    user=Depends(current_user),
    csrf=Depends(require_csrf)
):
    message = data.message.strip()

    if not message:
        raise HTTPException(
            400,
            "Message cannot be empty."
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

        if data.recipient_id == user["id"]:
            raise HTTPException(
                400,
                "You cannot message yourself."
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


# --------------------------------------------------
# ALERTS: SEND ALERT
# --------------------------------------------------

@router.post("/alerts")
def send_alert(
    data: AlertInput,
    user=Depends(current_user),
    csrf=Depends(require_csrf)
):
    message = data.message.strip()

    if not message:
        raise HTTPException(
            400,
            "Alert cannot be empty."
        )

    with db.connect() as con:
        cur = con.execute(
            """
            INSERT INTO boatman_alerts
            (sender_id, message, severity, created_at)
            VALUES (?, ?, 'urgent', ?)
            """,
            (user["id"], message, time.time())
        )

    return {
        "id": cur.lastrowid,
        "message": (
            "Alert recorded. Delivery to other users "
            "is not confirmed."
        )
    }


# --------------------------------------------------
# ALERTS: VIEW ALERTS
# --------------------------------------------------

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
            JOIN boatman_users u ON u.id = a.sender_id
            LEFT JOIN boatman_alert_acknowledgements ack
                ON ack.alert_id = a.id
                AND ack.user_id = ?
            ORDER BY a.created_at DESC
            LIMIT 100
            """,
            (user["id"],)
        ).fetchall()

    return [dict(row) for row in rows]


# --------------------------------------------------
# ALERTS: ACKNOWLEDGE ALERT
# --------------------------------------------------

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
            (alert_id, user["id"], time.time())
        )

    return {
        "message": "Alert acknowledged."
    }
