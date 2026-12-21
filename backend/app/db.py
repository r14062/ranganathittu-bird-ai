
"""SQLite storage for Ranganathittu Bird AI and Boatman Connect."""

import json
import sqlite3
import time
from contextlib import contextmanager

from .config import BIRDS_JSON, DB_PATH, MEDIA_JSON


SCHEMA = """
CREATE TABLE IF NOT EXISTS birds (
    bird_id TEXT PRIMARY KEY,
    english_name TEXT NOT NULL,
    kannada_name TEXT,
    hindi_name TEXT,
    scientific_name TEXT NOT NULL UNIQUE,
    image_url TEXT,
    audio_url TEXT,
    characteristics TEXT,
    habitat TEXT,
    food TEXT,
    migration TEXT,
    conservation_status TEXT,
    category TEXT,
    distribution TEXT,
    facts TEXT,
    vocal_description TEXT,
    birdnet_detectable INTEGER DEFAULT 1,
    wiki_title TEXT,
    image_credit TEXT,
    audio_credit TEXT
);

CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    message TEXT NOT NULL,
    created_at REAL
);

CREATE TABLE IF NOT EXISTS boatman_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'boatman', 'staff')),
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS boatman_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at REAL NOT NULL,
    created_at REAL NOT NULL,
    FOREIGN KEY(user_id) REFERENCES boatman_users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS boatman_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER NOT NULL,
    recipient_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    created_at REAL NOT NULL,
    read_at REAL,
    FOREIGN KEY(sender_id) REFERENCES boatman_users(id),
    FOREIGN KEY(recipient_id) REFERENCES boatman_users(id)
);

CREATE TABLE IF NOT EXISTS boatman_alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'urgent',
    created_at REAL NOT NULL,
    FOREIGN KEY(sender_id) REFERENCES boatman_users(id)
);

CREATE TABLE IF NOT EXISTS boatman_alert_acknowledgements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    alert_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    acknowledged_at REAL NOT NULL,
    UNIQUE(alert_id, user_id),
    FOREIGN KEY(alert_id) REFERENCES boatman_alerts(id),
    FOREIGN KEY(user_id) REFERENCES boatman_users(id)
);
"""

TEXT_FIELDS = [
    "characteristics",
    "habitat",
    "food",
    "migration",
    "distribution",
    "facts",
    "vocal_description",
]


@contextmanager
def connect():
    con = sqlite3.connect(DB_PATH, timeout=30)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")

    try:
        yield con
        con.commit()
    except Exception:
        con.rollback()
        raise
    finally:
        con.close()


def init_db() -> int:
    birds = json.loads(
        BIRDS_JSON.read_text(encoding="utf-8")
    )["birds"]

    media = (
        json.loads(MEDIA_JSON.read_text(encoding="utf-8"))
        if MEDIA_JSON.exists()
        else {}
    )

    with connect() as con:
        con.executescript(SCHEMA)

        # Reload only bird records; preserve Boatman accounts and messages.
        con.execute("DELETE FROM birds")

        for b in birds:
            m = media.get(b["bird_id"], {})
            img = m.get("image") or {}
            aud = m.get("audio") or {}

            con.execute(
                """
                INSERT INTO birds VALUES (
                    :bird_id, :en, :kn, :hi, :sci, :img, :aud,
                    :characteristics, :habitat, :food, :migration,
                    :cs, :category, :distribution, :facts,
                    :vocal_description, :bn, :wiki, :imgc, :audc
                )
                """,
                {
                    "bird_id": b["bird_id"],
                    "en": b["names"]["en"],
                    "kn": b["names"].get("kn"),
                    "hi": b["names"].get("hi"),
                    "sci": b["scientific_name"],
                    "img": img.get("local_url"),
                    "aud": aud.get("local_url"),
                    **{
                        f: json.dumps(
                            b.get(f, {}),
                            ensure_ascii=False
                        )
                        for f in TEXT_FIELDS
                    },
                    "cs": b.get("conservation_status"),
                    "category": b.get("category"),
                    "bn": (
                        1 if b.get("birdnet_detectable", True) else 0
                    ),
                    "wiki": b.get("wiki_title"),
                    "imgc": json.dumps(img or None),
                    "audc": json.dumps(aud or None),
                },
            )

    return len(birds)


def _row_to_bird(r: sqlite3.Row) -> dict:
    d = dict(r)

    for f in TEXT_FIELDS:
        d[f] = json.loads(d[f] or "{}")

    d["names"] = {
        "en": d["english_name"],
        "kn": d["kannada_name"],
        "hi": d["hindi_name"],
    }

    d["image_credit"] = json.loads(
        d["image_credit"] or "null"
    )
    d["audio_credit"] = json.loads(
        d["audio_credit"] or "null"
    )
    d["birdnet_detectable"] = bool(
        d["birdnet_detectable"]
    )

    return d


def list_birds(
    q: str | None = None,
    category: str | None = None
) -> list[dict]:
    sql = "SELECT * FROM birds WHERE 1=1"
    args = []

    if q:
        like = f"%{q.lower()}%"
        sql += """
            AND (
                lower(english_name) LIKE ?
                OR kannada_name LIKE ?
                OR hindi_name LIKE ?
                OR lower(scientific_name) LIKE ?
            )
        """
        args += [like, f"%{q}%", f"%{q}%", like]

    if category:
        sql += " AND category = ?"
        args.append(category)

    with connect() as con:
        rows = con.execute(
            sql + " ORDER BY english_name",
            args
        ).fetchall()

        return [_row_to_bird(r) for r in rows]


def get_bird(bird_id: str) -> dict | None:
    with connect() as con:
        r = con.execute(
            "SELECT * FROM birds WHERE bird_id = ?",
            (bird_id,)
        ).fetchone()

    return _row_to_bird(r) if r else None


def by_scientific() -> dict[str, dict]:
    return {
        b["scientific_name"].lower(): b
        for b in list_birds()
    }


def save_message(name: str, email: str, message: str):
    with connect() as con:
        con.execute(
            """
            INSERT INTO messages
            (name, email, message, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (name, email, message, time.time())
        )
