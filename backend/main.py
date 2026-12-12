import re
import secrets
from functools import wraps

import database
from argon2 import PasswordHasher
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(
    app,
    origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    supports_credentials=True,
)

hasher = PasswordHasher()

sessions = {}


def get_user_by_token(token):
    for user_id, session_token in sessions.items():
        if session_token == token:
            return user_id
    return None


def auth_required(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        token = request.cookies.get("session_token")
        if not token or get_user_by_token(token) is None:
            return jsonify({"success": False, "error": "Authentication required"}), 401
        return func(*args, **kwargs)

    return wrapper


@app.get("/")
def index():
    return "Hello, World!"


@app.post("/users/create")
def create_user():
    request_data = request.get_json()
    username = request_data.get("username")
    password = request_data.get("password")
    pswd_hash = hasher.hash(password)

    try:
        database.create_user(username, pswd_hash)
        return jsonify({"success": True})
    except ValueError:
        return jsonify({"success": False, "error": "Username already exists"}), 400


@app.post("/users/login")
def login():
    request_data = request.get_json()
    username = request_data.get("username")
    password = request_data.get("password")

    try:
        data = database.login(username, password)

        token = secrets.token_hex(16)

        sessions[data["id"]] = token

        response = jsonify({"success": True, "user": data})

        response.set_cookie(
            "session_token", token, httponly=True, secure=True, samesite="None"
        )

        return response
    except ValueError:
        return jsonify({"success": False, "error": "Invalid username or password"}), 401


@app.post("/users/logout")
def logout():
    token = request.cookies.get("session_token")
    if token:
        user_id = get_user_by_token(token)
        if user_id:
            del sessions[user_id]
    response = jsonify({"success": True})
    response.delete_cookie("session_token")
    return response


@app.get("/users/me")
@auth_required
def get_current_user():
    token = request.cookies.get("session_token")
    user_id = get_user_by_token(token)
    if not user_id:
        return jsonify({"success": False, "error": "User not found"}), 404

    user_data = database.get_user_by_id(user_id)
    if not user_data:
        return jsonify({"success": False, "error": "User not found"}), 404

    return jsonify({"success": True, "user": user_data})


@app.post("/users/change_username")
@auth_required
def change_username():
    token = request.cookies.get("session_token")
    user_id = get_user_by_token(token)
    if not user_id:
        return jsonify({"success": False, "error": "User not found"}), 404

    request_data = request.get_json()
    new_username = request_data.get("newUsername")
    if not new_username:
        return jsonify({"success": False, "error": "Missing new username"}), 400

    try:
        database.change_username(user_id, new_username)
        return jsonify({"success": True})
    except ValueError as e:
        return jsonify({"success": False, "error": str(e)}), 400


@app.post("/users/change_password")
@auth_required
def change_password():
    token = request.cookies.get("session_token")
    user_id = get_user_by_token(token)
    if not user_id:
        return jsonify({"success": False, "error": "User not found"}), 404

    request_data = request.get_json()
    new_password = request_data.get("newPassword")
    if not new_password:
        return jsonify({"success": False, "error": "Missing new password"}), 400

    hashed_password = hasher.hash(new_password)
    try:
        database.change_password(user_id, hashed_password)
        return jsonify({"success": True})
    except ValueError as e:
        return jsonify({"success": False, "error": str(e)}), 400


@app.get("/games/<int:user_id>")
@auth_required
def get_user_games(user_id):
    token = request.cookies.get("session_token")
    current_user_id = get_user_by_token(token)
    if not current_user_id:
        return jsonify({"success": False, "error": "User not found"}), 404

    try:
        min_game_id = request.args.get("minGameId", 0, type=int)
        max_game_id = request.args.get("maxGameId", 9999999, type=int)
        result_filter = request.args.get("resultFilter")
        result_filter_set = set(result_filter.split(",")) if result_filter else None
        for result in result_filter_set or []:
            if result not in ["0", "1", "2", "3", "4", "5", "6"]:
                return jsonify(
                    {"success": False, "error": "Invalid result filter"}
                ), 400
        result_filter_set = (
            {int(result) for result in result_filter_set} if result_filter_set else None
        )
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

    games, username = database.get_games_for_user(
        user_id,
        min_game_id=min_game_id,
        max_game_id=max_game_id,
        result_filter_set=result_filter_set,
    )
    return jsonify({"success": True, "games": games, "username": username})


@app.post("/games/submit")
@auth_required
def submit_game_result():
    token = request.cookies.get("session_token")
    user_id = get_user_by_token(token)
    if not user_id:
        return jsonify({"success": False, "error": "User not found"}), 404

    request_data = request.get_json()
    text = request_data.get("text")

    if not text:
        return jsonify({"success": False, "error": "Missing game result text"}), 400

    regex_pattern = r"^Wordle (\d{4}) ([1-6X])/6\*?\s*"
    header_match = re.match(regex_pattern, text)

    if not header_match:
        return jsonify(
            {"success": False, "error": "Invalid game result format, header"}
        ), 400

    try:
        game_id = int(header_match.group(1))
        if header_match.group(2) == "X":
            num_guesses = 0
        else:
            num_guesses = int(header_match.group(2))
        lines = text.splitlines()[1:]
        result = []
        for line in lines:
            if line.strip() == "":
                continue
            if not re.match(r"^[⬛🟨🟩⬜]{5}$", line):
                return jsonify(
                    {"success": False, "error": "Invalid game result format, line"}
                ), 400
            result.append(line.strip())
        if num_guesses == 0 and len(result) != 6:
            return jsonify(
                {
                    "success": False,
                    "error": "Number of guesses does not match the result",
                }
            ), 400
        if num_guesses > 0 and len(result) != num_guesses:
            return jsonify(
                {
                    "success": False,
                    "error": "Number of guesses does not match the result",
                }
            ), 400
        if num_guesses > 0 and result[-1] != "🟩🟩🟩🟩🟩":
            return jsonify(
                {"success": False, "error": "Game result does not indicate a win"}
            ), 400
        if num_guesses == 0 and result[-1] == "🟩🟩🟩🟩🟩":
            return jsonify(
                {
                    "success": False,
                    "error": "Game result indicates a win, but no guesses were made",
                }
            ), 400
        if num_guesses < 0 or num_guesses > 6:
            return jsonify(
                {"success": False, "error": "Invalid number of guesses"}
            ), 400
        if game_id < 0 or game_id > 9999:
            return jsonify({"success": False, "error": "Invalid game ID"}), 400
        remap = {
            "🟩": "G",
            "🟨": "Y",
            "⬛": "B",
            "⬜": "B",
        }
        result_remapped = " ".join(["".join(remap[c] for c in line) for line in result])
        database.submit_game(game_id, user_id, num_guesses, result_remapped)
        return jsonify({"success": True})
    except ValueError:
        return jsonify({"success": False, "error": "Failed to submit game result"}), 400


@app.post("/friends/add")
@auth_required
def add_friend():
    token = request.cookies.get("session_token")
    user_id = get_user_by_token(token)
    if not user_id:
        return jsonify({"success": False, "error": "User not found"}), 404

    request_data = request.get_json()
    friend_id = request_data.get("friend_id")

    if not friend_id:
        return jsonify({"success": False, "error": "Missing friend's ID"}), 400

    try:
        database.add_friend(user_id, friend_id)
        return jsonify({"success": True})
    except ValueError as e:
        return jsonify({"success": False, "error": str(e)}), 400


@app.get("/friends")
@auth_required
def get_friends():
    token = request.cookies.get("session_token")
    user_id = get_user_by_token(token)
    if not user_id:
        return jsonify({"success": False, "error": "User not found"}), 404

    try:
        friends = database.get_friends(user_id)
        return jsonify({"success": True, "friends": friends})
    except ValueError as e:
        return jsonify({"success": False, "error": str(e)}), 400


@app.post("/friends/remove")
@auth_required
def remove_friend():
    token = request.cookies.get("session_token")
    user_id = get_user_by_token(token)
    if not user_id:
        return jsonify({"success": False, "error": "User not found"}), 404

    request_data = request.get_json()
    friend_id = request_data.get("friend_id")

    if not friend_id:
        return jsonify({"success": False, "error": "Missing friend's ID"}), 400

    try:
        database.remove_friend(user_id, friend_id)
        return jsonify({"success": True})
    except ValueError as e:
        return jsonify({"success": False, "error": str(e)}), 400


@app.get("/friends/games/<int:game_id>")
@auth_required
def get_friends_game(game_id: int):
    token = request.cookies.get("session_token")
    user_id = get_user_by_token(token)
    if not user_id:
        return jsonify({"success": False, "error": "User not found"}), 404

    try:
        friends_today = database.get_friend_games(user_id, game_id)
        return jsonify({"success": True, "games": friends_today})
    except ValueError as e:
        return jsonify({"success": False, "error": str(e)}), 400


@app.get("/users")
def get_all_users():
    try:
        users = database.get_users()
        return jsonify({"success": True, "users": users})
    except ValueError as e:
        return jsonify({"success": False, "error": str(e)}), 400


def main():
    app.run(debug=True, port=5050)


if __name__ == "__main__":
    database.init_db()
    main()
