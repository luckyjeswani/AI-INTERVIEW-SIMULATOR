"""Tiny SQLite-backed user store.

We use the stdlib `sqlite3` module to avoid pulling in a full ORM. The
database file lives next to the backend code at ``backend/data/app.db``
so it persists between reloads. Connections are short-lived; SQLite is
fast enough for a demo with a handful of users.
"""

from __future__ import annotations

import sqlite3
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

ROOT_DIR = Path(__file__).parent
DATA_DIR = ROOT_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)
DB_PATH = DATA_DIR / "app.db"

_lock = threading.Lock()


def _conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _lock, _conn() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
                username      TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at    TEXT NOT NULL
            )
            """
        )


def create_user(email: str, username: str, password_hash: str) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    with _lock, _conn() as conn:
        cur = conn.execute(
            "INSERT INTO users(email, username, password_hash, created_at) "
            "VALUES (?, ?, ?, ?)",
            (email.strip().lower(), username.strip(), password_hash, now),
        )
        user_id = cur.lastrowid
    return {
        "id": user_id,
        "email": email.strip().lower(),
        "username": username.strip(),
        "created_at": now,
    }


def get_user_by_email(email: str) -> Optional[sqlite3.Row]:
    with _lock, _conn() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE email = ?",
            (email.strip().lower(),),
        ).fetchone()
    return row


def get_user_by_id(user_id: int) -> Optional[sqlite3.Row]:
    with _lock, _conn() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE id = ?", (user_id,)
        ).fetchone()
    return row


def public_user(row: sqlite3.Row | dict) -> dict:
    """Strip the password hash before returning a user to the client."""
    if isinstance(row, sqlite3.Row):
        row = dict(row)
    row.pop("password_hash", None)
    return row
