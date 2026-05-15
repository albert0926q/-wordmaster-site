#!/usr/bin/env python3
"""WordMaster local backend server.

- Serves the static SPA in this folder.
- Stores demo production data in SQLite.
- Provides JSON APIs for auth, words, learning state, tests, reports, settings.
- Provides POST /api/export/words-pdf to generate A4 PDF new-word sheets.
- Provides POST /api/handwriting/recognize as an integration placeholder.

Run:
  python server.py
Open:
  http://127.0.0.1:8000
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import io
import json
import mimetypes
import os
import secrets
import sqlite3
import time
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, quote, unquote, urlparse

ROOT = Path(__file__).resolve().parent
HOST = os.environ.get("WORDMASTER_HOST", "127.0.0.1")
PORT = int(os.environ.get("WORDMASTER_PORT", "8000"))
DB_PATH = Path(os.environ.get("WORDMASTER_DB", ROOT / "wordmaster.sqlite3"))
TOKEN_SECRET = os.environ.get("WORDMASTER_TOKEN_SECRET", "wordmaster-dev-secret").encode("utf-8")
TOKEN_TTL_SECONDS = int(os.environ.get("WORDMASTER_TOKEN_TTL_SECONDS", str(7 * 24 * 60 * 60)))

CARD_VALUES = {"YELLOW", "PURPLE", "WHITE"}
ACTIVITY_LIMIT = 80

SEED_WORDS = [
    {
        "id": "u1-w1",
        "course": "中考核心",
        "unit": "Unit 1",
        "word": "apple",
        "phonetic": "/ˈæp.əl/",
        "meaning": "苹果",
        "sentence": "I eat an apple every morning.",
        "card": "YELLOW",
        "learnProgress": 1,
        "correctCount": 0,
        "wrongCount": 2,
        "readCount": 0,
        "readPassed": False,
    },
    {
        "id": "u1-w2",
        "course": "中考核心",
        "unit": "Unit 1",
        "word": "bridge",
        "phonetic": "/brɪdʒ/",
        "meaning": "桥；桥梁",
        "sentence": "The bridge connects the two towns.",
        "card": "YELLOW",
        "learnProgress": 0,
        "correctCount": 0,
        "wrongCount": 3,
        "readCount": 0,
        "readPassed": False,
    },
    {
        "id": "u1-w3",
        "course": "中考核心",
        "unit": "Unit 1",
        "word": "camera",
        "phonetic": "/ˈkæm.rə/",
        "meaning": "照相机；摄像机",
        "sentence": "She bought a new camera for the trip.",
        "card": "PURPLE",
        "learnProgress": 2,
        "correctCount": 1,
        "wrongCount": 1,
        "readCount": 1,
        "readPassed": False,
    },
    {
        "id": "u1-w4",
        "course": "中考核心",
        "unit": "Unit 1",
        "word": "difficult",
        "phonetic": "/ˈdɪf.ɪ.kəlt/",
        "meaning": "困难的",
        "sentence": "This problem is difficult but important.",
        "card": "PURPLE",
        "learnProgress": 1,
        "correctCount": 1,
        "wrongCount": 1,
        "readCount": 2,
        "readPassed": True,
    },
    {
        "id": "u1-w5",
        "course": "中考核心",
        "unit": "Unit 1",
        "word": "education",
        "phonetic": "/ˌedʒ.uˈkeɪ.ʃən/",
        "meaning": "教育",
        "sentence": "Education changes lives.",
        "card": "WHITE",
        "learnProgress": 3,
        "correctCount": 4,
        "wrongCount": 0,
        "readCount": 3,
        "readPassed": True,
    },
    {
        "id": "u2-w1",
        "course": "中考核心",
        "unit": "Unit 2",
        "word": "festival",
        "phonetic": "/ˈfes.tɪ.vəl/",
        "meaning": "节日；庆典",
        "sentence": "The festival begins in October.",
        "card": "YELLOW",
        "learnProgress": 0,
        "correctCount": 0,
        "wrongCount": 2,
        "readCount": 0,
        "readPassed": False,
    },
    {
        "id": "u2-w2",
        "course": "中考核心",
        "unit": "Unit 2",
        "word": "hospital",
        "phonetic": "/ˈhɒs.pɪ.təl/",
        "meaning": "医院",
        "sentence": "He works in a children's hospital.",
        "card": "YELLOW",
        "learnProgress": 2,
        "correctCount": 0,
        "wrongCount": 4,
        "readCount": 1,
        "readPassed": False,
    },
    {
        "id": "u2-w3",
        "course": "中考核心",
        "unit": "Unit 2",
        "word": "important",
        "phonetic": "/ɪmˈpɔː.tənt/",
        "meaning": "重要的",
        "sentence": "It is important to review every day.",
        "card": "WHITE",
        "learnProgress": 3,
        "correctCount": 5,
        "wrongCount": 0,
        "readCount": 4,
        "readPassed": True,
    },
    {
        "id": "u2-w4",
        "course": "中考核心",
        "unit": "Unit 2",
        "word": "journey",
        "phonetic": "/ˈdʒɜː.ni/",
        "meaning": "旅行；旅程",
        "sentence": "The learning journey starts today.",
        "card": "PURPLE",
        "learnProgress": 1,
        "correctCount": 1,
        "wrongCount": 2,
        "readCount": 1,
        "readPassed": False,
    },
    {
        "id": "u2-w5",
        "course": "中考核心",
        "unit": "Unit 2",
        "word": "knowledge",
        "phonetic": "/ˈnɒl.ɪdʒ/",
        "meaning": "知识",
        "sentence": "Knowledge grows through practice.",
        "card": "WHITE",
        "learnProgress": 3,
        "correctCount": 6,
        "wrongCount": 0,
        "readCount": 5,
        "readPassed": True,
    },
    {
        "id": "u3-w1",
        "course": "高频词组",
        "unit": "Unit 3",
        "word": "language",
        "phonetic": "/ˈlæŋ.ɡwɪdʒ/",
        "meaning": "语言",
        "sentence": "Language is a bridge between people.",
        "card": "YELLOW",
        "learnProgress": 0,
        "correctCount": 0,
        "wrongCount": 2,
        "readCount": 0,
        "readPassed": False,
    },
    {
        "id": "u3-w2",
        "course": "高频词组",
        "unit": "Unit 3",
        "word": "memory",
        "phonetic": "/ˈmem.ər.i/",
        "meaning": "记忆；回忆",
        "sentence": "Good memory comes from repetition.",
        "card": "PURPLE",
        "learnProgress": 2,
        "correctCount": 1,
        "wrongCount": 1,
        "readCount": 2,
        "readPassed": True,
    },
]

BADGE_DEFINITIONS = [
    ("BADGE_FIRST_LOGIN", "初次见面", "首次进入 WordMaster。", "🎉", json.dumps({"type": "login"}, ensure_ascii=False)),
    ("BADGE_7DAY_STREAK", "坚持一周", "连续学习 7 天。", "🔥", json.dumps({"type": "login_streak", "target": 7}, ensure_ascii=False)),
    ("BADGE_30DAY_STREAK", "月度达人", "连续学习 30 天。", "👑", json.dumps({"type": "login_streak", "target": 30}, ensure_ascii=False)),
    ("BADGE_100_WORDS", "百词斩", "累计掌握 100 个白卡词。", "⚡", json.dumps({"type": "mastered_words", "target": 100}, ensure_ascii=False)),
    ("BADGE_500_WORDS", "词汇达人", "累计掌握 500 个白卡词。", "💎", json.dumps({"type": "mastered_words", "target": 500}, ensure_ascii=False)),
    ("BADGE_1000_WORDS", "词汇大师", "累计掌握 1000 个白卡词。", "🏆", json.dumps({"type": "mastered_words", "target": 1000}, ensure_ascii=False)),
    ("BADGE_UNIT_10", "单元终结者", "完成 10 次单元测试。", "🎯", json.dumps({"type": "unit_tests", "target": 10}, ensure_ascii=False)),
    ("BADGE_PERFECT_TEST", "完美测试", "单元测试获得 100 分。", "⭐", json.dumps({"type": "perfect_test"}, ensure_ascii=False)),
    ("BADGE_SPEED_TYPING", "打字高手", "打字速度达到 100 字符/分钟。", "⌨️", json.dumps({"type": "typing_cpm", "target": 100}, ensure_ascii=False)),
    ("BADGE_NIGHT_OWL", "深夜学霸", "晚上 10 点后完成一次学习动作。", "🌙", json.dumps({"type": "night_study"}, ensure_ascii=False)),
]

DEFAULT_SETTINGS = {
    "forceReading": True,
    "englishReadCount": 2,
    "chineseReadCount": 1,
    "reviewTrigger": "EVERY_LOGIN",
    "inputMode": "typing",
    "unitTestFrequency": "AFTER_EACH_UNIT",
    "dictationFrequency": "AFTER_EACH_UNIT",
    "dictationWordCount": 30,
    "superTestFrequency": "WEEKLY",
    "shortcuts": True,
    "sound": True,
    "animation": True,
}

SETTING_COLUMNS = {
    "forceReading": "force_reading",
    "englishReadCount": "english_read_count",
    "chineseReadCount": "chinese_read_count",
    "reviewTrigger": "review_trigger",
    "inputMode": "input_mode",
    "unitTestFrequency": "unit_test_frequency",
    "dictationFrequency": "dictation_frequency",
    "dictationWordCount": "dictation_word_count",
    "superTestFrequency": "super_test_frequency",
    "shortcuts": "shortcuts",
    "sound": "sound",
    "animation": "animation",
}


class ApiError(Exception):
    def __init__(self, status: int, message: str, code: int = 1):
        super().__init__(message)
        self.status = status
        self.message = message
        self.code = code


class WordMasterConnection(sqlite3.Connection):
    def __exit__(self, exc_type: Any, exc_value: Any, traceback: Any) -> bool:
        result = super().__exit__(exc_type, exc_value, traceback)
        self.close()
        return result


def now_iso() -> str:
    return datetime.now().isoformat(timespec="seconds")


def today_key() -> str:
    return datetime.now().date().isoformat()


def add_days_key(days: int, from_key: str | None = None) -> str:
    base = datetime.fromisoformat(from_key).date() if from_key else datetime.now().date()
    return (base + timedelta(days=days)).isoformat()


def next_review_key(card: str, from_key: str | None = None) -> str:
    interval = {"YELLOW": 0, "PURPLE": 2, "WHITE": 7}.get(card, 1)
    return add_days_key(interval, from_key)


def json_dumps(payload: Any) -> str:
    return json.dumps(payload, ensure_ascii=False, separators=(",", ":"))


def json_response(handler: BaseHTTPRequestHandler, payload: dict[str, Any], status: int = 200) -> None:
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(data)))
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.end_headers()
    handler.wfile.write(data)


def ok(data: Any = None, **extra: Any) -> dict[str, Any]:
    payload: dict[str, Any] = {"code": 0, "data": data if data is not None else {}}
    payload.update(extra)
    return payload


def read_json(handler: BaseHTTPRequestHandler) -> dict[str, Any]:
    length = int(handler.headers.get("Content-Length", "0") or 0)
    if length <= 0:
        return {}
    body = handler.rfile.read(length)
    try:
        payload = json.loads(body.decode("utf-8"))
    except json.JSONDecodeError as exc:
        raise ApiError(400, "Invalid JSON body") from exc
    if not isinstance(payload, dict):
        raise ApiError(400, "JSON body must be an object")
    return payload


def get_conn() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, factory=WordMasterConnection)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def ensure_database() -> None:
    conn = get_conn()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL DEFAULT '',
                display_name TEXT NOT NULL,
                last_login_date TEXT,
                login_streak INTEGER NOT NULL DEFAULT 0,
                best_typing_cpm INTEGER NOT NULL DEFAULT 0,
                night_study INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS words (
                id TEXT PRIMARY KEY,
                course TEXT NOT NULL,
                unit_name TEXT NOT NULL,
                word TEXT NOT NULL,
                phonetic TEXT,
                meaning TEXT,
                sentence TEXT,
                sort_order INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS word_status (
                user_id INTEGER NOT NULL,
                word_id TEXT NOT NULL,
                card TEXT NOT NULL CHECK (card IN ('YELLOW', 'PURPLE', 'WHITE')),
                correct_count INTEGER NOT NULL DEFAULT 0,
                wrong_count INTEGER NOT NULL DEFAULT 0,
                learn_progress INTEGER NOT NULL DEFAULT 0,
                read_passed INTEGER NOT NULL DEFAULT 0,
                read_count INTEGER NOT NULL DEFAULT 0,
                last_review_time TEXT,
                next_review_time TEXT,
                mastered_at TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (user_id, word_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS word_reading_record (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                word_id TEXT NOT NULL,
                confidence REAL,
                transcript TEXT,
                manual INTEGER NOT NULL DEFAULT 0,
                passed INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS learning_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                type TEXT NOT NULL,
                title TEXT NOT NULL,
                meta_json TEXT NOT NULL DEFAULT '{}',
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS user_learning_config (
                user_id INTEGER PRIMARY KEY,
                force_reading INTEGER NOT NULL DEFAULT 1,
                english_read_count INTEGER NOT NULL DEFAULT 2,
                chinese_read_count INTEGER NOT NULL DEFAULT 1,
                review_trigger TEXT NOT NULL DEFAULT 'EVERY_LOGIN',
                input_mode TEXT NOT NULL DEFAULT 'typing',
                unit_test_frequency TEXT NOT NULL DEFAULT 'AFTER_EACH_UNIT',
                dictation_frequency TEXT NOT NULL DEFAULT 'AFTER_EACH_UNIT',
                dictation_word_count INTEGER NOT NULL DEFAULT 30,
                super_test_frequency TEXT NOT NULL DEFAULT 'WEEKLY',
                shortcuts INTEGER NOT NULL DEFAULT 1,
                sound INTEGER NOT NULL DEFAULT 1,
                animation INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS badge_definition (
                badge_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT NOT NULL,
                icon TEXT NOT NULL,
                trigger_condition TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS user_badge (
                user_id INTEGER NOT NULL,
                badge_id TEXT NOT NULL,
                awarded_at TEXT NOT NULL,
                displayed INTEGER NOT NULL DEFAULT 1,
                PRIMARY KEY (user_id, badge_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (badge_id) REFERENCES badge_definition(badge_id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS test_history (
                id TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                unit_name TEXT NOT NULL,
                total INTEGER NOT NULL,
                correct INTEGER NOT NULL,
                score INTEGER NOT NULL,
                results_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS export_record (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                export_type TEXT NOT NULL,
                scope TEXT NOT NULL,
                word_count INTEGER NOT NULL,
                file_name TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            """
        )
        seed_words(conn)
        seed_badges(conn)
        demo = get_or_create_user(conn, "Demo学生", "")
        ensure_user_defaults(conn, demo["id"])
        conn.commit()
    finally:
        conn.close()


def seed_words(conn: sqlite3.Connection) -> None:
    now = now_iso()
    for index, word in enumerate(SEED_WORDS):
        conn.execute(
            """
            INSERT INTO words (id, course, unit_name, word, phonetic, meaning, sentence, sort_order, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                course = excluded.course,
                unit_name = excluded.unit_name,
                word = excluded.word,
                phonetic = excluded.phonetic,
                meaning = excluded.meaning,
                sentence = excluded.sentence,
                sort_order = excluded.sort_order,
                updated_at = excluded.updated_at
            """,
            (
                word["id"],
                word["course"],
                word["unit"],
                word["word"],
                word["phonetic"],
                word["meaning"],
                word["sentence"],
                index,
                now,
                now,
            ),
        )


def seed_badges(conn: sqlite3.Connection) -> None:
    now = now_iso()
    for badge in BADGE_DEFINITIONS:
        conn.execute(
            """
            INSERT INTO badge_definition (badge_id, name, description, icon, trigger_condition, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(badge_id) DO UPDATE SET
                name = excluded.name,
                description = excluded.description,
                icon = excluded.icon,
                trigger_condition = excluded.trigger_condition
            """,
            (*badge, now),
        )


def b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode((data + padding).encode("ascii"))


def hash_password(password: str) -> str:
    if not password:
        return ""
    salt = secrets.token_bytes(16)
    rounds = 120_000
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, rounds)
    return f"pbkdf2_sha256${rounds}${b64url(salt)}${b64url(digest)}"


def verify_password(password: str, stored: str) -> bool:
    if not stored:
        return True
    try:
        algorithm, rounds_text, salt_text, digest_text = stored.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), b64url_decode(salt_text), int(rounds_text))
        return hmac.compare_digest(b64url(digest), digest_text)
    except Exception:
        return False


def create_token(user_id: int) -> str:
    payload = {"uid": user_id, "iat": int(time.time()), "exp": int(time.time()) + TOKEN_TTL_SECONDS}
    body = b64url(json_dumps(payload).encode("utf-8"))
    signature = b64url(hmac.new(TOKEN_SECRET, body.encode("ascii"), hashlib.sha256).digest())
    return f"{body}.{signature}"


def parse_token(token: str) -> dict[str, Any]:
    try:
        body, signature = token.split(".", 1)
        expected = b64url(hmac.new(TOKEN_SECRET, body.encode("ascii"), hashlib.sha256).digest())
        if not hmac.compare_digest(signature, expected):
            raise ApiError(401, "Invalid token")
        payload = json.loads(b64url_decode(body).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            raise ApiError(401, "Token expired")
        return payload
    except ApiError:
        raise
    except Exception as exc:
        raise ApiError(401, "Invalid token") from exc


def get_or_create_user(conn: sqlite3.Connection, username: str, password: str | None = None) -> sqlite3.Row:
    username = (username or "Demo学生").strip()[:50] or "Demo学生"
    row = conn.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
    now = now_iso()
    if row:
        if row["password_hash"] and password is not None and not verify_password(password, row["password_hash"]):
            raise ApiError(401, "用户名或密码错误")
        if not row["password_hash"] and password:
            conn.execute(
                "UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?",
                (hash_password(password), now, row["id"]),
            )
            row = conn.execute("SELECT * FROM users WHERE id = ?", (row["id"],)).fetchone()
        return row
    conn.execute(
        """
        INSERT INTO users (username, password_hash, display_name, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (username, hash_password(password or ""), username, now, now),
    )
    return conn.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()


def touch_login(conn: sqlite3.Connection, user_id: int) -> sqlite3.Row:
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    if not user:
        raise ApiError(401, "User not found")
    today = today_key()
    if user["last_login_date"] == today:
        award_badges(conn, user_id)
        return user
    yesterday = add_days_key(-1)
    streak = int(user["login_streak"] or 0) + 1 if user["last_login_date"] == yesterday else 1
    now = now_iso()
    conn.execute(
        "UPDATE users SET last_login_date = ?, login_streak = ?, updated_at = ? WHERE id = ?",
        (today, streak, now, user_id),
    )
    log_event(conn, user_id, "LOGIN", "进入今日学习", {"streak": streak})
    award_badges(conn, user_id)
    return conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()


def ensure_user_defaults(conn: sqlite3.Connection, user_id: int) -> None:
    ensure_user_settings(conn, user_id)
    now = now_iso()
    for index, word in enumerate(SEED_WORDS):
        last_review = add_days_key(-((index % 5) + 1))
        next_review = next_review_key(word["card"], last_review)
        conn.execute(
            """
            INSERT OR IGNORE INTO word_status (
                user_id, word_id, card, correct_count, wrong_count, learn_progress,
                read_passed, read_count, last_review_time, next_review_time,
                mastered_at, created_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                word["id"],
                word["card"],
                word["correctCount"],
                word["wrongCount"],
                word["learnProgress"],
                1 if word["readPassed"] else 0,
                word["readCount"],
                last_review,
                next_review,
                now if word["card"] == "WHITE" else None,
                now,
                now,
            ),
        )


def ensure_user_settings(conn: sqlite3.Connection, user_id: int) -> None:
    now = now_iso()
    conn.execute(
        """
        INSERT OR IGNORE INTO user_learning_config (
            user_id, force_reading, english_read_count, chinese_read_count, review_trigger,
            input_mode, unit_test_frequency, dictation_frequency, dictation_word_count,
            super_test_frequency, shortcuts, sound, animation, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            int(DEFAULT_SETTINGS["forceReading"]),
            DEFAULT_SETTINGS["englishReadCount"],
            DEFAULT_SETTINGS["chineseReadCount"],
            DEFAULT_SETTINGS["reviewTrigger"],
            DEFAULT_SETTINGS["inputMode"],
            DEFAULT_SETTINGS["unitTestFrequency"],
            DEFAULT_SETTINGS["dictationFrequency"],
            DEFAULT_SETTINGS["dictationWordCount"],
            DEFAULT_SETTINGS["superTestFrequency"],
            int(DEFAULT_SETTINGS["shortcuts"]),
            int(DEFAULT_SETTINGS["sound"]),
            int(DEFAULT_SETTINGS["animation"]),
            now,
            now,
        ),
    )


def row_bool(value: Any) -> bool:
    return bool(int(value or 0))


def public_user(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "username": row["username"],
        "displayName": row["display_name"],
        "lastLoginDate": row["last_login_date"],
        "loginStreak": row["login_streak"],
        "bestTypingCpm": row["best_typing_cpm"],
        "nightStudy": row_bool(row["night_study"]),
    }


def settings_payload(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "forceReading": row_bool(row["force_reading"]),
        "englishReadCount": row["english_read_count"],
        "chineseReadCount": row["chinese_read_count"],
        "reviewTrigger": row["review_trigger"],
        "inputMode": row["input_mode"],
        "unitTestFrequency": row["unit_test_frequency"],
        "dictationFrequency": row["dictation_frequency"],
        "dictationWordCount": row["dictation_word_count"],
        "superTestFrequency": row["super_test_frequency"],
        "shortcuts": row_bool(row["shortcuts"]),
        "sound": row_bool(row["sound"]),
        "animation": row_bool(row["animation"]),
    }


def get_settings(conn: sqlite3.Connection, user_id: int) -> dict[str, Any]:
    ensure_user_settings(conn, user_id)
    row = conn.execute("SELECT * FROM user_learning_config WHERE user_id = ?", (user_id,)).fetchone()
    return settings_payload(row)


def update_settings(conn: sqlite3.Connection, user_id: int, patch: dict[str, Any]) -> dict[str, Any]:
    ensure_user_settings(conn, user_id)
    updates: list[str] = []
    values: list[Any] = []
    for key, column in SETTING_COLUMNS.items():
        if key not in patch:
            continue
        value = patch[key]
        if isinstance(DEFAULT_SETTINGS[key], bool):
            value = 1 if bool(value) else 0
        elif isinstance(DEFAULT_SETTINGS[key], int):
            value = int(value)
        else:
            value = str(value)
        updates.append(f"{column} = ?")
        values.append(value)
    if updates:
        updates.append("updated_at = ?")
        values.extend([now_iso(), user_id])
        conn.execute(f"UPDATE user_learning_config SET {', '.join(updates)} WHERE user_id = ?", values)
    return get_settings(conn, user_id)


def word_payload(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "course": row["course"],
        "unit": row["unit_name"],
        "word": row["word"],
        "phonetic": row["phonetic"] or "",
        "meaning": row["meaning"] or "",
        "sentence": row["sentence"] or "",
        "card": row["card"],
        "correctCount": row["correct_count"],
        "wrongCount": row["wrong_count"],
        "learnProgress": row["learn_progress"],
        "readPassed": row_bool(row["read_passed"]),
        "readCount": row["read_count"],
        "lastReview": row["last_review_time"],
        "nextReview": row["next_review_time"],
        "masteredAt": row["mastered_at"],
    }


def get_user_words(
    conn: sqlite3.Connection,
    user_id: int,
    unit: str | None = None,
    card: str | None = None,
    ids: list[str] | None = None,
) -> list[dict[str, Any]]:
    ensure_user_defaults(conn, user_id)
    where = ["ws.user_id = ?"]
    params: list[Any] = [user_id]
    if unit:
        where.append("w.unit_name = ?")
        params.append(unit)
    if card:
        normalized = card.upper()
        if normalized not in CARD_VALUES:
            raise ApiError(400, "Invalid card")
        where.append("ws.card = ?")
        params.append(normalized)
    if ids:
        placeholders = ",".join("?" for _ in ids)
        where.append(f"w.id IN ({placeholders})")
        params.extend(ids)
    rows = conn.execute(
        f"""
        SELECT w.*, ws.card, ws.correct_count, ws.wrong_count, ws.learn_progress,
               ws.read_passed, ws.read_count, ws.last_review_time, ws.next_review_time, ws.mastered_at
        FROM words w
        JOIN word_status ws ON ws.word_id = w.id
        WHERE {' AND '.join(where)}
        ORDER BY w.sort_order, w.word
        """,
        params,
    ).fetchall()
    return [word_payload(row) for row in rows]


def get_word(conn: sqlite3.Connection, user_id: int, word_id: str) -> dict[str, Any]:
    words = get_user_words(conn, user_id, ids=[word_id])
    if not words:
        raise ApiError(404, "Word not found")
    return words[0]


def counts(conn: sqlite3.Connection, user_id: int) -> dict[str, int]:
    ensure_user_defaults(conn, user_id)
    result = {"ALL": 0, "YELLOW": 0, "PURPLE": 0, "WHITE": 0}
    rows = conn.execute(
        "SELECT card, COUNT(*) AS total FROM word_status WHERE user_id = ? GROUP BY card",
        (user_id,),
    ).fetchall()
    for row in rows:
        result[row["card"]] = row["total"]
        result["ALL"] += row["total"]
    return result


def update_word_status(conn: sqlite3.Connection, user_id: int, word_id: str, patch: dict[str, Any]) -> dict[str, Any]:
    current = get_word(conn, user_id, word_id)
    card = str(patch.get("card", current["card"])).upper()
    if card not in CARD_VALUES:
        raise ApiError(400, "Invalid card")

    values = {
        "card": card,
        "correct_count": int(patch.get("correct_count", patch.get("correctCount", current["correctCount"]))),
        "wrong_count": int(patch.get("wrong_count", patch.get("wrongCount", current["wrongCount"]))),
        "learn_progress": int(patch.get("learn_progress", patch.get("learnProgress", current["learnProgress"]))),
        "read_passed": 1 if bool(patch.get("read_passed", patch.get("readPassed", current["readPassed"]))) else 0,
        "read_count": int(patch.get("read_count", patch.get("readCount", current["readCount"]))),
    }
    values["learn_progress"] = max(0, min(3, values["learn_progress"]))
    mastered_at = current["masteredAt"]
    if card == "WHITE" and current["card"] != "WHITE":
        mastered_at = now_iso()
    if card != "WHITE":
        mastered_at = None

    conn.execute(
        """
        UPDATE word_status
        SET card = ?, correct_count = ?, wrong_count = ?, learn_progress = ?,
            read_passed = ?, read_count = ?, last_review_time = ?, next_review_time = ?,
            mastered_at = ?, updated_at = ?
        WHERE user_id = ? AND word_id = ?
        """,
        (
            values["card"],
            values["correct_count"],
            values["wrong_count"],
            values["learn_progress"],
            values["read_passed"],
            values["read_count"],
            today_key(),
            next_review_key(card),
            mastered_at,
            now_iso(),
            user_id,
            word_id,
        ),
    )
    award_badges(conn, user_id)
    return get_word(conn, user_id, word_id)


def normalize(text: str) -> str:
    return "".join(ch for ch in str(text or "").lower() if "a" <= ch <= "z")


def levenshtein(a: str, b: str) -> int:
    previous = list(range(len(b) + 1))
    for i, char_a in enumerate(a, start=1):
        current = [i]
        for j, char_b in enumerate(b, start=1):
            cost = 0 if char_a == char_b else 1
            current.append(min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost))
        previous = current
    return previous[-1]


def similarity(a: str, b: str) -> float:
    a = normalize(a)
    b = normalize(b)
    if not a or not b:
        return 0.0
    return 1 - levenshtein(a, b) / max(len(a), len(b))


def apply_answer_result(conn: sqlite3.Connection, user_id: int, word_id: str, answer: str) -> dict[str, Any]:
    word = get_word(conn, user_id, word_id)
    score = similarity(answer, word["word"])
    correct = score >= 0.86
    if correct:
        patch: dict[str, Any] = {
            "correctCount": int(word["correctCount"] or 0) + 1,
            "wrongCount": max(0, int(word["wrongCount"] or 0) - 1),
        }
        if word["card"] == "PURPLE" and patch["correctCount"] >= 2:
            patch["card"] = "WHITE"
            patch["learnProgress"] = 3
        elif word["card"] == "YELLOW":
            patch["learnProgress"] = min(3, int(word["learnProgress"] or 0) + 1)
        updated = update_word_status(conn, user_id, word_id, patch)
    else:
        severe = score < 0.55
        updated = update_word_status(
            conn,
            user_id,
            word_id,
            {
                "wrongCount": int(word["wrongCount"] or 0) + 1,
                "correctCount": 0,
                "card": "YELLOW" if severe else "PURPLE",
                "learnProgress": 0 if severe else min(int(word["learnProgress"] or 0), 2),
            },
        )
    return {"correct": correct, "similarity": round(score, 4), "word": updated}


def log_event(conn: sqlite3.Connection, user_id: int, event_type: str, title: str, meta: dict[str, Any] | None = None) -> None:
    now = now_iso()
    conn.execute(
        """
        INSERT INTO learning_events (user_id, type, title, meta_json, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (user_id, event_type, title, json_dumps(meta or {}), now),
    )
    if datetime.now().hour >= 22 and event_type != "LOGIN":
        conn.execute("UPDATE users SET night_study = 1, updated_at = ? WHERE id = ?", (now, user_id))


def latest_events(conn: sqlite3.Connection, user_id: int, limit: int = 10) -> list[dict[str, Any]]:
    rows = conn.execute(
        """
        SELECT id, type, title, meta_json, created_at
        FROM learning_events
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT ?
        """,
        (user_id, limit),
    ).fetchall()
    return [
        {
            "id": row["id"],
            "type": row["type"],
            "title": row["title"],
            "meta": json.loads(row["meta_json"] or "{}"),
            "at": row["created_at"],
        }
        for row in rows
    ]


def award_badges(conn: sqlite3.Connection, user_id: int) -> list[dict[str, Any]]:
    seed_badges(conn)
    c = counts(conn, user_id)
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    test_count = conn.execute("SELECT COUNT(*) AS total FROM test_history WHERE user_id = ?", (user_id,)).fetchone()["total"]
    has_perfect = conn.execute(
        "SELECT 1 FROM test_history WHERE user_id = ? AND score = 100 LIMIT 1",
        (user_id,),
    ).fetchone()
    unlocked: list[str] = []
    if user["last_login_date"]:
        unlocked.append("BADGE_FIRST_LOGIN")
    if int(user["login_streak"] or 0) >= 7:
        unlocked.append("BADGE_7DAY_STREAK")
    if int(user["login_streak"] or 0) >= 30:
        unlocked.append("BADGE_30DAY_STREAK")
    if c["WHITE"] >= 100:
        unlocked.append("BADGE_100_WORDS")
    if c["WHITE"] >= 500:
        unlocked.append("BADGE_500_WORDS")
    if c["WHITE"] >= 1000:
        unlocked.append("BADGE_1000_WORDS")
    if test_count >= 10:
        unlocked.append("BADGE_UNIT_10")
    if has_perfect:
        unlocked.append("BADGE_PERFECT_TEST")
    if int(user["best_typing_cpm"] or 0) >= 100:
        unlocked.append("BADGE_SPEED_TYPING")
    if row_bool(user["night_study"]):
        unlocked.append("BADGE_NIGHT_OWL")

    now = now_iso()
    newly_awarded: list[dict[str, Any]] = []
    for badge_id in unlocked:
        before = conn.total_changes
        conn.execute(
            "INSERT OR IGNORE INTO user_badge (user_id, badge_id, awarded_at) VALUES (?, ?, ?)",
            (user_id, badge_id, now),
        )
        if conn.total_changes > before:
            badge = conn.execute("SELECT * FROM badge_definition WHERE badge_id = ?", (badge_id,)).fetchone()
            newly_awarded.append(badge_payload(badge, now, True))
    return newly_awarded


def badge_payload(row: sqlite3.Row, awarded_at: str | None = None, displayed: bool = False) -> dict[str, Any]:
    condition = json.loads(row["trigger_condition"] or "{}")
    return {
        "id": row["badge_id"],
        "name": row["name"],
        "desc": row["description"],
        "icon": row["icon"],
        "triggerCondition": condition,
        "awardedAt": awarded_at,
        "unlocked": bool(awarded_at),
        "displayed": displayed,
    }


def get_badges(conn: sqlite3.Connection, user_id: int) -> list[dict[str, Any]]:
    award_badges(conn, user_id)
    rows = conn.execute(
        """
        SELECT bd.*, ub.awarded_at, COALESCE(ub.displayed, 0) AS displayed
        FROM badge_definition bd
        LEFT JOIN user_badge ub ON ub.badge_id = bd.badge_id AND ub.user_id = ?
        ORDER BY bd.created_at, bd.badge_id
        """,
        (user_id,),
    ).fetchall()
    return [badge_payload(row, row["awarded_at"], row_bool(row["displayed"])) for row in rows]


def test_history(conn: sqlite3.Connection, user_id: int, limit: int = 30) -> list[dict[str, Any]]:
    rows = conn.execute(
        """
        SELECT id, unit_name, total, correct, score, results_json, created_at
        FROM test_history
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT ?
        """,
        (user_id, limit),
    ).fetchall()
    return [
        {
            "id": row["id"],
            "unit": row["unit_name"],
            "total": row["total"],
            "correct": row["correct"],
            "score": row["score"],
            "date": row["created_at"][:10],
            "results": json.loads(row["results_json"] or "[]"),
        }
        for row in rows
    ]


def export_history(conn: sqlite3.Connection, user_id: int, limit: int = 20) -> list[dict[str, Any]]:
    rows = conn.execute(
        """
        SELECT id, export_type, scope, word_count, file_name, created_at
        FROM export_record
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT ?
        """,
        (user_id, limit),
    ).fetchall()
    return [
        {
            "id": row["id"],
            "type": row["export_type"],
            "scope": row["scope"],
            "wordCount": row["word_count"],
            "fileName": row["file_name"],
            "date": row["created_at"][:10],
        }
        for row in rows
    ]


def report_overview(conn: sqlite3.Connection, user_id: int) -> dict[str, Any]:
    c = counts(conn, user_id)
    words = get_user_words(conn, user_id)
    weak = sorted(words, key=lambda item: (-int(item["wrongCount"] or 0), item["word"]))[:5]
    total = max(c["ALL"], 1)
    read_passed = sum(1 for word in words if word["readPassed"])
    return {
        "counts": c,
        "weakWords": weak,
        "readPassRate": round(read_passed / total, 4),
        "readPassed": read_passed,
        "totalReadCount": sum(int(word["readCount"] or 0) for word in words),
        "exportReady": c["YELLOW"] + c["PURPLE"],
        "latestActivity": latest_events(conn, user_id, 10),
        "latestTest": (test_history(conn, user_id, 1) or [None])[0],
    }


def bootstrap_payload(conn: sqlite3.Connection, user: sqlite3.Row) -> dict[str, Any]:
    ensure_user_defaults(conn, user["id"])
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
    return {
        "user": public_user(user),
        "words": get_user_words(conn, user["id"]),
        "units": get_units(conn),
        "settings": get_settings(conn, user["id"]),
        "badges": get_badges(conn, user["id"]),
        "testHistory": test_history(conn, user["id"]),
        "exportHistory": export_history(conn, user["id"]),
        "report": report_overview(conn, user["id"]),
    }


def get_units(conn: sqlite3.Connection) -> list[dict[str, Any]]:
    rows = conn.execute(
        """
        SELECT course, unit_name, COUNT(*) AS word_count
        FROM words
        GROUP BY course, unit_name
        ORDER BY MIN(sort_order)
        """
    ).fetchall()
    return [{"course": row["course"], "unit": row["unit_name"], "wordCount": row["word_count"]} for row in rows]


def trim_text(value: Any, limit: int) -> str:
    text = str(value or "").strip()
    return text if len(text) <= limit else text[: max(0, limit - 1)] + "…"


def register_pdf_font() -> str:
    """Return a ReportLab font name that supports Chinese when possible."""
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.cidfonts import UnicodeCIDFont
    from reportlab.pdfbase.ttfonts import TTFont

    candidates = [
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc",
        "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc",
        "/System/Library/Fonts/PingFang.ttc",
        "C:/Windows/Fonts/msyh.ttc",
        "C:/Windows/Fonts/simhei.ttf",
    ]
    for font_path in candidates:
        if Path(font_path).exists():
            try:
                pdfmetrics.registerFont(TTFont("WordMasterCJK", font_path, subfontIndex=0))
                return "WordMasterCJK"
            except Exception:
                continue
    try:
        pdfmetrics.registerFont(UnicodeCIDFont("STSong-Light"))
        return "STSong-Light"
    except Exception:
        return "Helvetica"


def generate_words_pdf(payload: dict[str, Any]) -> bytes:
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.units import mm
    from reportlab.pdfgen import canvas

    font_name = register_pdf_font()
    words = payload.get("words") or []
    username = trim_text(payload.get("username") or "学生", 20)
    export_date = datetime.now().strftime("%Y-%m-%d")
    scope = payload.get("scope") or "YELLOW_PURPLE"

    buffer = io.BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    margin_x = 12 * mm
    top = height - 12 * mm
    bottom = 13 * mm
    header_h = 18 * mm
    footer_h = 8 * mm
    grid_top = top - header_h
    grid_bottom = bottom + footer_h
    grid_h = grid_top - grid_bottom
    grid_w = width - margin_x * 2
    cols = 6
    rows = 10
    cell_w = grid_w / cols
    cell_h = grid_h / rows
    per_page = cols * rows

    status_map = {
        "YELLOW": ("生词", colors.HexColor("#fff2cc"), colors.HexColor("#8a4b00")),
        "PURPLE": ("模糊", colors.HexColor("#f1e8ff"), colors.HexColor("#6427b4")),
        "WHITE": ("熟词", colors.HexColor("#f2f4f7"), colors.HexColor("#475467")),
    }

    page_count = max(1, (len(words) + per_page - 1) // per_page)

    for page_index in range(page_count):
        chunk = words[page_index * per_page : (page_index + 1) * per_page]
        pdf.setFillColor(colors.HexColor("#111827"))
        pdf.setFont(font_name, 9)
        pdf.drawString(margin_x, top, username)
        pdf.drawRightString(width - margin_x, top, export_date)
        pdf.setFont(font_name, 16)
        pdf.drawCentredString(width / 2, top - 9 * mm, "WordMaster 生词本")
        pdf.setFont(font_name, 8)
        pdf.setFillColor(colors.HexColor("#667085"))
        scope_label = {"YELLOW_PURPLE": "黄卡 + 紫卡", "YELLOW": "仅黄卡", "ALL": "全部", "CUSTOM": "自定义"}.get(scope, scope)
        pdf.drawCentredString(width / 2, top - 14 * mm, f"范围：{scope_label} · A4 每页 60 词位")

        for i in range(per_page):
            col = i % cols
            row = i // cols
            x = margin_x + col * cell_w
            y = grid_top - (row + 1) * cell_h
            pdf.setStrokeColor(colors.HexColor("#cfd4dc"))
            pdf.setLineWidth(0.45)
            pdf.roundRect(x + 0.6 * mm, y + 0.6 * mm, cell_w - 1.2 * mm, cell_h - 1.2 * mm, 2 * mm, stroke=1, fill=0)
            if i >= len(chunk):
                continue
            word = chunk[i]
            card = str(word.get("card") or "YELLOW").upper()
            tag, tag_bg, tag_fg = status_map.get(card, status_map["YELLOW"])
            pad_x = x + 2.4 * mm
            base_y = y + cell_h - 5 * mm
            pdf.setFillColor(colors.HexColor("#111827"))
            pdf.setFont("Helvetica-Bold", 10)
            pdf.drawString(pad_x, base_y, trim_text(word.get("word"), 13))
            pdf.setFont("Helvetica", 7)
            pdf.setFillColor(colors.HexColor("#667085"))
            pdf.drawString(pad_x, base_y - 4.5 * mm, trim_text(word.get("phonetic"), 18))
            pdf.setFont(font_name, 7.5)
            pdf.setFillColor(colors.HexColor("#344054"))
            pdf.drawString(pad_x, base_y - 9.2 * mm, trim_text(word.get("meaning"), 14))

            tag_w = 12 * mm
            tag_h = 4 * mm
            tag_x = pad_x
            tag_y = y + 2.5 * mm
            pdf.setFillColor(tag_bg)
            pdf.roundRect(tag_x, tag_y, tag_w, tag_h, 2 * mm, stroke=0, fill=1)
            pdf.setFillColor(tag_fg)
            pdf.setFont(font_name, 6.2)
            pdf.drawCentredString(tag_x + tag_w / 2, tag_y + 1.1 * mm, tag)

        pdf.setFillColor(colors.HexColor("#667085"))
        pdf.setFont(font_name, 8)
        pdf.drawString(margin_x, bottom, f"共 {len(words)} 个词 · WordMaster")
        pdf.drawRightString(width - margin_x, bottom, f"第 {page_index + 1}/{page_count} 页")
        pdf.showPage()

    pdf.save()
    return buffer.getvalue()


def words_for_export(conn: sqlite3.Connection, user_id: int, payload: dict[str, Any]) -> list[dict[str, Any]]:
    if isinstance(payload.get("words"), list) and payload["words"]:
        return payload["words"]
    scope = str(payload.get("scope") or "YELLOW_PURPLE").upper()
    if scope == "CUSTOM":
        word_ids = payload.get("word_ids") or payload.get("wordIds") or []
        if not isinstance(word_ids, list) or not word_ids:
            raise ApiError(400, "CUSTOM export requires word_ids")
        return get_user_words(conn, user_id, ids=[str(item) for item in word_ids])
    words = get_user_words(conn, user_id)
    if scope == "YELLOW_PURPLE":
        words = [word for word in words if word["card"] in {"YELLOW", "PURPLE"}]
    elif scope == "YELLOW":
        words = [word for word in words if word["card"] == "YELLOW"]
    elif scope != "ALL":
        raise ApiError(400, "Invalid export scope")
    return sorted(words, key=lambda item: ({"YELLOW": 1, "PURPLE": 2, "WHITE": 3}.get(item["card"], 9), item["word"]))


class WordMasterHandler(BaseHTTPRequestHandler):
    server_version = "WordMasterDev/0.2"

    def log_message(self, fmt: str, *args: Any) -> None:
        print("[%s] %s" % (self.log_date_time_string(), fmt % args))

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/") or parsed.path == "/healthz":
            self.handle_json_endpoint("GET", parsed)
            return
        self.serve_static(parsed)

    def do_POST(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self.handle_json_endpoint("POST", parsed)
            return
        json_response(self, {"code": 404, "message": "Not found"}, 404)

    def do_PATCH(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self.handle_json_endpoint("PATCH", parsed)
            return
        json_response(self, {"code": 404, "message": "Not found"}, 404)

    def serve_static(self, parsed: Any) -> None:
        requested = unquote(parsed.path.lstrip("/")) or "index.html"
        path = (ROOT / requested).resolve()
        try:
            path.relative_to(ROOT)
        except ValueError:
            path = ROOT / "index.html"
        if not path.exists() or path.is_dir():
            path = ROOT / "index.html"
        data = path.read_bytes()
        content_type = mimetypes.guess_type(str(path))[0] or "application/octet-stream"
        if path.suffix in {".html", ".css", ".js", ".md"}:
            content_type += "; charset=utf-8"
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def handle_json_endpoint(self, method: str, parsed: Any) -> None:
        try:
            ensure_database()
            conn = get_conn()
            try:
                payload = self.route_api(conn, method, parsed)
                conn.commit()
            finally:
                conn.close()
            if payload is not None:
                json_response(self, payload)
        except ApiError as exc:
            json_response(self, {"code": exc.code, "message": exc.message}, exc.status)
        except Exception as exc:
            json_response(self, {"code": 1, "message": str(exc)}, 500)

    def route_api(self, conn: sqlite3.Connection, method: str, parsed: Any) -> dict[str, Any] | None:
        path = parsed.path.rstrip("/") or "/"
        query = parse_qs(parsed.query)

        if method == "GET" and path == "/healthz":
            return ok({"ok": True, "app": "wordmaster", "db": str(DB_PATH)})

        if method == "POST" and path == "/api/auth/login":
            body = read_json(self)
            user = get_or_create_user(conn, str(body.get("username") or "Demo学生"), body.get("password"))
            ensure_user_defaults(conn, user["id"])
            user = touch_login(conn, user["id"])
            return ok({"token": create_token(user["id"]), "user": public_user(user), "bootstrap": bootstrap_payload(conn, user)})

        user = self.current_user(conn)

        if method == "GET" and path == "/api/bootstrap":
            return ok(bootstrap_payload(conn, user))
        if method == "GET" and path == "/api/me":
            return ok(public_user(user))
        if method == "GET" and path == "/api/units":
            return ok(get_units(conn))
        if method == "GET" and path == "/api/words":
            unit = (query.get("unit") or [None])[0]
            card = (query.get("card") or [None])[0]
            return ok(get_user_words(conn, user["id"], unit=unit, card=card))
        if method == "GET" and path == "/api/settings":
            return ok(get_settings(conn, user["id"]))
        if method in {"POST", "PATCH"} and path == "/api/settings":
            return ok(update_settings(conn, user["id"], read_json(self)))
        if method == "GET" and path == "/api/report/overview":
            return ok(report_overview(conn, user["id"]))
        if method == "GET" and path == "/api/achievements":
            return ok(get_badges(conn, user["id"]))
        if method == "GET" and path == "/api/test-history":
            return ok(test_history(conn, user["id"]))

        if method in {"POST", "PATCH"} and path == "/api/word-status":
            body = read_json(self)
            word_id = str(body.get("word_id") or body.get("wordId") or "")
            if not word_id:
                raise ApiError(400, "word_id is required")
            patch = body.get("patch") if isinstance(body.get("patch"), dict) else body
            word = update_word_status(conn, user["id"], word_id, patch)
            log_event(conn, user["id"], "WORD_STATUS", f"{word['word']} 标记为{word['card']}", {"card": word["card"]})
            return ok(word)

        if method == "POST" and path == "/api/reading/record":
            body = read_json(self)
            word_id = str(body.get("word_id") or body.get("wordId") or "")
            if not word_id:
                raise ApiError(400, "word_id is required")
            passed = bool(body.get("passed", True))
            confidence = float(body.get("confidence", 1) or 0)
            transcript = str(body.get("transcript") or "")
            manual = bool(body.get("manual", False))
            word = get_word(conn, user["id"], word_id)
            conn.execute(
                """
                INSERT INTO word_reading_record (user_id, word_id, confidence, transcript, manual, passed, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (user["id"], word_id, confidence, transcript, int(manual), int(passed), now_iso()),
            )
            updated = update_word_status(
                conn,
                user["id"],
                word_id,
                {"readCount": int(word["readCount"] or 0) + 1, "readPassed": passed or word["readPassed"]},
            )
            log_event(conn, user["id"], "READING", f"跟读{'通过' if passed else '未通过'}：{word['word']}", {"confidence": confidence, "manual": manual})
            return ok({"word": updated, "newBadges": award_badges(conn, user["id"])})

        if method == "POST" and path == "/api/dictation/submit":
            body = read_json(self)
            word_id = str(body.get("word_id") or body.get("wordId") or "")
            answer = str(body.get("answer") or "")
            if not word_id or not answer:
                raise ApiError(400, "word_id and answer are required")
            result = apply_answer_result(conn, user["id"], word_id, answer)
            if body.get("typingCpm"):
                conn.execute(
                    "UPDATE users SET best_typing_cpm = MAX(best_typing_cpm, ?), updated_at = ? WHERE id = ?",
                    (int(body["typingCpm"]), now_iso(), user["id"]),
                )
            log_event(
                conn,
                user["id"],
                "DICTATION",
                f"听写{'正确' if result['correct'] else '错误'}：{result['word']['word']}",
                {"mode": body.get("mode") or "typing", "answer": answer, "similarity": result["similarity"]},
            )
            return ok({**result, "newBadges": award_badges(conn, user["id"])})

        if method == "POST" and path == "/api/tests/submit":
            body = read_json(self)
            return ok(submit_unit_test(conn, user["id"], body))

        if method == "POST" and path == "/api/export/words-pdf":
            self.handle_pdf_export(conn, user, read_json(self))
            return None

        if method == "POST" and path == "/api/handwriting/recognize":
            _ = read_json(self)
            raise ApiError(501, "Handwriting OCR provider is not configured. Connect Tencent/Baidu OCR here.", code=501)

        raise ApiError(404, "Not found", 404)

    def current_user(self, conn: sqlite3.Connection) -> sqlite3.Row:
        auth = self.headers.get("Authorization", "")
        if auth.lower().startswith("bearer "):
            payload = parse_token(auth.split(" ", 1)[1].strip())
            user = conn.execute("SELECT * FROM users WHERE id = ?", (payload["uid"],)).fetchone()
            if not user:
                raise ApiError(401, "User not found")
            ensure_user_defaults(conn, user["id"])
            return user
        user = get_or_create_user(conn, "Demo学生", "")
        ensure_user_defaults(conn, user["id"])
        return user

    def handle_pdf_export(self, conn: sqlite3.Connection, user: sqlite3.Row, payload: dict[str, Any]) -> None:
        words = words_for_export(conn, user["id"], payload)
        export_payload = {
            **payload,
            "words": words,
            "username": payload.get("username") or user["display_name"],
            "scope": payload.get("scope") or "YELLOW_PURPLE",
        }
        pdf_bytes = generate_words_pdf(export_payload)
        date = datetime.now().strftime("%Y%m%d")
        filename_ascii = f"wordbook_{date}.pdf"
        filename_utf8 = quote(f"生词本_{date}.pdf")
        disposition = f"attachment; filename=\"{filename_ascii}\"; filename*=UTF-8''{filename_utf8}"
        conn.execute(
            """
            INSERT INTO export_record (user_id, export_type, scope, word_count, file_name, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (user["id"], "PDF", str(export_payload["scope"]), len(words), f"生词本_{date}.pdf", now_iso()),
        )
        log_event(conn, user["id"], "EXPORT", f"导出生词本 {len(words)} 词", {"type": "PDF", "scope": export_payload["scope"]})
        self.send_response(200)
        self.send_header("Content-Type", "application/pdf")
        self.send_header("Content-Disposition", disposition)
        self.send_header("Content-Length", str(len(pdf_bytes)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(pdf_bytes)


def submit_unit_test(conn: sqlite3.Connection, user_id: int, body: dict[str, Any]) -> dict[str, Any]:
    unit = str(body.get("unit") or "")
    results = body.get("results") or []
    if not isinstance(results, list) or not results:
        raise ApiError(400, "results are required")

    evaluated = []
    correct_count = 0
    for item in results:
        if not isinstance(item, dict):
            continue
        word_id = str(item.get("word_id") or item.get("wordId") or "")
        answer = str(item.get("answer") or "")
        if not word_id:
            continue
        result = apply_answer_result(conn, user_id, word_id, answer)
        correct_count += 1 if result["correct"] else 0
        evaluated.append(
            {
                "wordId": word_id,
                "word": result["word"]["word"],
                "answer": answer,
                "correct": result["correct"],
                "similarity": result["similarity"],
            }
        )
        if not unit:
            unit = result["word"]["unit"]

    total = max(len(evaluated), 1)
    score = round(correct_count / total * 100)
    record_id = f"{int(time.time() * 1000)}-{unit or 'unit'}"
    conn.execute(
        """
        INSERT INTO test_history (id, user_id, unit_name, total, correct, score, results_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (record_id, user_id, unit or "未命名单元", total, correct_count, score, json_dumps(evaluated), now_iso()),
    )
    log_event(conn, user_id, "TEST", f"{unit or '单元'} 单元测试 {score} 分", {"score": score})
    return {
        "id": record_id,
        "unit": unit or "未命名单元",
        "total": total,
        "correct": correct_count,
        "score": score,
        "results": evaluated,
        "newBadges": award_badges(conn, user_id),
    }


def main() -> None:
    ensure_database()
    server = ThreadingHTTPServer((HOST, PORT), WordMasterHandler)
    print(f"WordMaster dev server: http://{HOST}:{PORT}")
    print(f"SQLite database: {DB_PATH}")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
