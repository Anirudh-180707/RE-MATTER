import os
from pathlib import Path

from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.database import Base, engine
from app import models
from app.api import router

# Create any missing tables, then add nullable ownership fields to existing SQLite tables.
Base.metadata.create_all(bind=engine)

if engine.dialect.name == "sqlite":
    migrations = {
        "materials": {
            "external_id": "VARCHAR(80)",
            "availability_date": "VARCHAR(30)",
            "owner_id": "INTEGER REFERENCES users(id)",
        },
        "forecasts": {
            "external_id": "VARCHAR(80)",
            "category": "VARCHAR(100)",
            "expected_date": "VARCHAR(30)",
            "risk_reason": "TEXT",
            "result_type": "VARCHAR(80)",
            "method": "VARCHAR(120)",
            "owner_id": "INTEGER REFERENCES users(id)",
        },
        "exchanges": {
            "external_id": "VARCHAR(80)",
            "exchange_type": "VARCHAR(80)",
            "supply_forecast_id": "VARCHAR(80)",
            "demand_forecast_id": "VARCHAR(80)",
            "category": "VARCHAR(100)",
            "matching_basis": "JSON",
            "history": "JSON",
            "proposer_id": "INTEGER REFERENCES users(id)",
            "supplier_user_id": "INTEGER REFERENCES users(id)",
            "seeker_user_id": "INTEGER REFERENCES users(id)",
        },
    }
    with engine.begin() as connection:
        for table, columns in migrations.items():
            existing = {row[1] for row in connection.execute(text(f"PRAGMA table_info({table})"))}
            for column, sql_type in columns.items():
                if column not in existing:
                    connection.execute(text(f"ALTER TABLE {table} ADD COLUMN {column} {sql_type}"))
        for table, column in (
            ("materials", "owner_id"),
            ("forecasts", "owner_id"),
            ("exchanges", "proposer_id"),
            ("exchanges", "supplier_user_id"),
            ("exchanges", "seeker_user_id"),
        ):
            connection.execute(text(f"CREATE INDEX IF NOT EXISTS ix_{table}_{column} ON {table} ({column})"))

app = FastAPI(
    title="RE:MATTER API",
    description="Database-backed API for circular construction material management.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(router)


@app.get("/")
def root():
    return {"project": "RE:MATTER", "message": "RE:MATTER Backend API is running", "version": "2.0.0"}


@app.get("/health")
def health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception:
        return {"status": "unhealthy", "database": "disconnected"}


@app.get("/api")
def api_info():
    return {"modules": ["auth", "materials", "forecasts", "exchanges", "impact", "sync"], "status": "development", "api_version": "2.0.0"}
