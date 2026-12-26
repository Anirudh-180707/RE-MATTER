import json
import sqlite3
import urllib.request
import urllib.error
import getpass
from pathlib import Path

BASE = "http://127.0.0.1:8001"
DB = Path("backend/rematter.db")
passed = failed = skipped = 0

def check(label, ok, detail=""):
    global passed, failed
    print(f"{'PASS' if ok else 'FAIL'} | {label} {detail}")
    if ok:
        passed += 1
    else:
        failed += 1

def call(method, path, payload=None, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            body = response.read().decode()
            return response.status, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()

print("\n=== 1. UNAUTHENTICATED ACCESS ===")
for path in ["/api/auth/me", "/api/materials", "/api/forecasts",
             "/api/exchanges", "/api/impact"]:
    status, _ = call("GET", path)
    check(f"GET {path} requires authentication", status == 401, f"(HTTP {status})")

print("\n=== 2. AUTHENTICATE EXISTING TEST ACCOUNT ===")
email = "sample@mail.com"
password = getpass.getpass("Password for sample@mail.com (input hidden): ")
status, result = call("POST", "/api/auth/login",
                      {"email": email, "password": password})
token = result.get("accessToken") if status == 200 else None
check("Existing account login", token is not None, f"(HTTP {status})")

if token:
    connection = sqlite3.connect(str(DB.resolve()))
    connection.row_factory = sqlite3.Row
    try:
        material = connection.execute(
            "SELECT id, external_id FROM materials WHERE owner_id IS NULL ORDER BY id LIMIT 1"
        ).fetchone()
        forecast = connection.execute(
            "SELECT id, external_id FROM forecasts WHERE owner_id IS NULL ORDER BY id LIMIT 1"
        ).fetchone()
        exchange = connection.execute(
            """SELECT id, external_id, status FROM exchanges
               WHERE proposer_id IS NULL AND supplier_user_id IS NULL
               AND seeker_user_id IS NULL ORDER BY id LIMIT 1"""
        ).fetchone()
    finally:
        connection.close()

    print("\n=== 3. LEGACY MATERIAL PROTECTION ===")
    if material:
        mid = material["external_id"] or f"MAT-{material['id']}"
        status, _ = call("PUT", f"/api/materials/{mid}", {}, token)
        check("Legacy material update is rejected", status == 403, f"(HTTP {status})")
    else:
        skipped += 1
        print("SKIP | No legacy material found")

    print("\n=== 4. LEGACY FORECAST PROTECTION ===")
    if forecast:
        fid = forecast["external_id"] or f"FC-{forecast['id']}"
        status, _ = call("GET", "/api/forecasts", token=token)
        visible = status == 200 and any(x.get("id") == fid for x in _)
        check("Legacy forecast remains visible", visible, f"(HTTP {status})")
        print("INFO | Forecast deletion is guarded in source by require_owner_or_admin; no destructive DELETE was issued.")
    else:
        skipped += 1
        print("SKIP | No legacy forecast found")

    print("\n=== 5. LEGACY EXCHANGE PROTECTION ===")
    if exchange:
        xid = exchange["external_id"] or f"TX-{exchange['id']}"
        status, _ = call(
            "POST", f"/api/exchanges/{xid}/transition",
            {"status": "NotAValidTransition"}, token
        )
        check("Legacy exchange transition is rejected", status == 403, f"(HTTP {status})")
    else:
        skipped += 1
        print("SKIP | No legacy exchange found")

print(f"\nRESULT: {passed} passed, {failed} failed, {skipped} skipped")
