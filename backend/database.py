import sqlite3
from contextlib import contextmanager
from typing import Generator

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

DB_PATH = "database.db"
CONNECTION_TIMEOUT = 5.0

hasher = PasswordHasher()


def _connect() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH, timeout=CONNECTION_TIMEOUT)
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


@contextmanager
def _transaction(write: bool = False) -> Generator[sqlite3.Cursor, None, None]:
    connection = _connect()
    try:
        connection.execute("BEGIN IMMEDIATE" if write else "BEGIN")
        cursor = connection.cursor()
        yield cursor
        connection.commit()
    except BaseException:
        connection.rollback()
        raise
    finally:
        connection.close()


def init_db():
    with _transaction(write=True) as cursor:
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                pswd_hash TEXT NOT NULL
            )
            """
        )
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS games (
                game_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                score INTEGER NOT NULL,
                detail TEXT NOT NULL,
                PRIMARY KEY (game_id, user_id),
                FOREIGN KEY (user_id) REFERENCES users (id)
            );
            """
        )
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS friends (
                user_id INTEGER NOT NULL,
                friend_id INTEGER NOT NULL,
                PRIMARY KEY (user_id, friend_id),
                FOREIGN KEY (user_id) REFERENCES users (id),
                FOREIGN KEY (friend_id) REFERENCES users (id)
            );
            """
        )
        cursor.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_games_user_id ON games (user_id, game_id);
            """
        )
        cursor.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_user_username ON users (username);
            """
        )


def submit_game(game_id: int, user_id: int, score: int, detail: str):
    with _transaction(write=True) as cursor:
        cursor.execute(
            """
            SELECT 1
            FROM games
            WHERE game_id = ? AND user_id = ?
            """,
            (game_id, user_id),
        )
        if cursor.fetchone():
            raise ValueError("Game already submitted for this user")

        cursor.execute(
            """
            INSERT INTO games (game_id, user_id, score, detail)
            VALUES (?, ?, ?, ?)
            """,
            (game_id, user_id, score, detail),
        )


def get_games_for_user(
    user_id: int,
    min_game_id: int = 0,
    max_game_id: int = 9999999,
    result_filter_set: set[int] | None = None,
):
    if result_filter_set is None:
        result_filter_set = {0, 1, 2, 3, 4, 5, 6}

    placeholders = ",".join("?" for _ in result_filter_set)

    with _transaction() as cursor:
        cursor.execute(
            f"""
            SELECT game_id, score, detail
            FROM games
            WHERE user_id = ? AND game_id >= ? AND game_id <= ?
            AND score IN ({placeholders})
            """,
            (user_id, min_game_id, max_game_id) + tuple(result_filter_set),
        )
        rows = cursor.fetchall()
        print(f"Fetched games for user_id {user_id}: {rows}")

        cursor.execute(
            """
            SELECT username
            FROM users
            WHERE id = ?
            """,
            (user_id,),
        )
        user_row = cursor.fetchone()
        if not user_row:
            raise ValueError("User not found")

        return [
            {"game_id": row[0], "score": row[1], "detail": row[2]} for row in rows
        ], user_row[0]


def get_user_by_id(user_id: int):
    with _transaction() as cursor:
        cursor.execute(
            """
            SELECT id, username
            FROM users
            WHERE id = ?
            """,
            (user_id,),
        )
        row = cursor.fetchone()
        if row:
            return {"id": row[0], "username": row[1]}
        return None


def login(username: str, password: str):
    with _transaction() as cursor:
        cursor.execute(
            """
            SELECT id, username, pswd_hash
            FROM users
            WHERE username = ?
            """,
            (username,),
        )
        row = cursor.fetchone()

    if row:
        try:
            hasher.verify(row[2], password)
        except (InvalidHashError, VerificationError):
            raise ValueError("Invalid username or password") from None
        return {"id": row[0], "username": row[1]}

    raise ValueError("Invalid username or password")


def create_user(username: str, pswd_hash: str):
    with _transaction(write=True) as cursor:
        cursor.execute(
            """
            SELECT id
            FROM users
            WHERE username = ?
            """,
            (username,),
        )
        if cursor.fetchone():
            raise ValueError("Username already exists")

        cursor.execute(
            """
            INSERT INTO users (username, pswd_hash)
            VALUES (?, ?)
            """,
            (username, pswd_hash),
        )
    return True


def change_username(user_id: int, new_username: str):
    with _transaction(write=True) as cursor:
        cursor.execute(
            """
            SELECT id
            FROM users
            WHERE username = ?
            """,
            (new_username,),
        )
        if cursor.fetchone():
            raise ValueError("Username already exists")

        cursor.execute(
            """
            UPDATE users
            SET username = ?
            WHERE id = ?
            """,
            (new_username, user_id),
        )


def change_password(user_id: int, new_password_hash: str):
    with _transaction(write=True) as cursor:
        cursor.execute(
            """
            UPDATE users
            SET pswd_hash = ?
            WHERE id = ?
            """,
            (new_password_hash, user_id),
        )


def add_friend(user_id: int, friend_id: int):
    with _transaction(write=True) as cursor:
        cursor.execute(
            """
            SELECT 1
            FROM friends
            WHERE user_id = ? AND friend_id = ?
            """,
            (user_id, friend_id),
        )
        if cursor.fetchone():
            raise ValueError("Friend already added")

        cursor.execute(
            """
            INSERT INTO friends (user_id, friend_id)
            VALUES (?, ?)
            """,
            (user_id, friend_id),
        )


def get_friends(user_id: int):
    with _transaction() as cursor:
        cursor.execute(
            """
            SELECT friend_id, u.username
            FROM friends
            JOIN users u ON friends.friend_id = u.id
            WHERE user_id = ?
            """,
            (user_id,),
        )
        rows = cursor.fetchall()
        return [{"id": row[0], "username": row[1]} for row in rows]


def remove_friend(user_id: int, friend_id: int):
    with _transaction(write=True) as cursor:
        cursor.execute(
            """
            DELETE FROM friends
            WHERE user_id = ? AND friend_id = ?
            """,
            (user_id, friend_id),
        )


def get_friend_games(user_id: int, game_id: int):
    with _transaction() as cursor:
        cursor.execute(
            """
            SELECT g.score, g.detail, u2.username, f.friend_id
            FROM users u
            JOIN friends f ON u.id = f.friend_id
            JOIN users u2 ON f.friend_id = u2.id
            LEFT JOIN games g ON f.friend_id = g.user_id AND g.game_id = ?
            WHERE f.user_id = ?
            """,
            (game_id, user_id),
        )
        rows = cursor.fetchall()
        return [
            {"friend_id": row[3], "username": row[2], "score": row[0], "detail": row[1]}
            for row in rows
        ]


def get_users():
    with _transaction() as cursor:
        cursor.execute(
            """
            SELECT id, username
            FROM users
            """
        )
        rows = cursor.fetchall()
        return [{"id": row[0], "username": row[1]} for row in rows]
