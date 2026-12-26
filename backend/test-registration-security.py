import json
import urllib.request
import urllib.error
import uuid
import sqlite3
from pathlib import Path

base = "http://127.0.0.1:8001"
email = f"security-test-{uuid.uuid4().hex[:12]}@example.com"
password = "TemporaryTestPassword!2026"
user_id = None
passed = 0
failed = 0

def check(name, condition, detail=""):
    global passed, failed
    print(f"{'PASS' if condition else 'FAIL'} | {name} {detail}")
    if condition:
        passed += 1
    else:
        failed += 1

def request(method, path, payload=None, token=None):
    data = json.dumps(payload).encode() if payload is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(
        base + path, data=data, headers=headers, method=method
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            return response.status, json.loads(response.read().decode())
    except urllib.error.HTTPError as error:
        body = error.read().decode()
        try:
            body = json.loads(body)
        except Exception:
            pass
        return error.code, body

try:
    status, result = request(
        "POST",
        "/api/auth/register",
        {
            "name": "Temporary Security Test",
            "email": email,
            "password": password,
            "role": "admin"
        }
    )

    check("Registration succeeds", status == 201, f"(HTTP {status})")

    if status == 201:
        user = result.get("user", {})
        token = result.get("accessToken")
        user_id = user.get("id")

        check(
            "Registration ignores requested admin role",
            user.get("role") == "user",
            f"(returned role: {user.get('role')})"
        )

        status_me, me = request(
            "GET", "/api/auth/me", token=token
        )
        check(
            "Authenticated account reports normal role",
            status_me == 200 and me.get("role") == "user",
            f"(HTTP {status_me})"
        )

        status_materials, materials = request(
            "GET", "/api/materials", token=token
        )
        check(
            "Normal account can access authenticated marketplace",
            status_materials == 200,
            f"(HTTP {status_materials})"
        )

        status_forecasts, forecasts = request(
            "GET", "/api/forecasts", token=token
        )
        check(
            "Normal account can access forecasts",
            status_forecasts == 200,
            f"(HTTP {status_forecasts})"
        )

finally:
    if user_id is not None:
        db_path = Path("backend/rematter.db").resolve()
        connection = sqlite3.connect(str(db_path))
        try:
            row = connection.execute(
                "SELECT id, email, role FROM users WHERE id = ? AND email = ?",
                (user_id, email)
            ).fetchone()

            if row:
                connection.execute(
                    "DELETE FROM users WHERE id = ? AND email = ?",
                    (user_id, email)
                )
                connection.commit()
                print("CLEANUP | Temporary test account deleted")
            else:
                print("CLEANUP | Exact temporary account not found; nothing deleted")
        finally:
            connection.close()

print(f"\nRESULT: {passed} passed, {failed} failed")
