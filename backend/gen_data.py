import random
import sqlite3

db = sqlite3.connect("database.db", check_same_thread=False)


def generate_wordle_data():
    if random.random() < 0.2:
        data = ""
        for _ in range(6):
            while True:
                result = "".join(random.choices(["B", "Y", "G"], k=5))
                if result != "GGGGG":
                    break
            data += result + " "
        return 0, data.strip()

    n_turns = random.randint(1, 6)
    data = ""
    for _ in range(n_turns - 1):
        while True:
            result = "".join(random.choices(["B", "Y", "G"], k=5))
            if result != "GGGGG":
                break
        data += result + " "
    data += "GGGGG"
    return n_turns, data


for game_id in range(1970):
    if random.random() < 0.8:
        n_turns, data = generate_wordle_data()
        score = n_turns
        cursor = db.cursor()
        cursor.execute(
            """
            INSERT INTO games (game_id, user_id, score, detail)
            VALUES (?, ?, ?, ?)
            """,
            (game_id, 1, score, data),
        )
        db.commit()


def submit_game(game_id: int, user_id: int, score: int, detail: str):
    cursor = db.cursor()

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
    db.commit()


def get_games_for_user(
    user_id: int,
    min_game_id: int = 0,
    max_game_id: int = 9999999,
    result_filter_set: set[int] | None = None,
):
    if result_filter_set is None:
        result_filter_set = {0, 1, 2, 3, 4, 5, 6}

    cursor = db.cursor()

    placeholders = ",".join("?" for _ in result_filter_set)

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
    cursor = db.cursor()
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
    cursor = db.cursor()
    cursor.execute(
        """
        SELECT pswd_hash
        FROM users
        WHERE username = ?
        """,
        (username,),
    )
    row = cursor.fetchone()

    if row:
        pswd_hash = row[0]
        try:
            hasher = PasswordHasher()
            hasher.verify(pswd_hash, password)
            cursor.execute(
                """
                SELECT id, username
                FROM users
                WHERE username = ?
                """,
                (username,),
            )
            row = cursor.fetchone()
            if row:
                return {"id": row[0], "username": row[1]}

            raise ValueError("Invalid username or password")
        except Exception:
            raise ValueError("Invalid username or password")

    raise ValueError("Invalid username or password")


def create_user(username: str, pswd_hash: str):
    cursor = db.cursor()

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
    db.commit()
    return True
