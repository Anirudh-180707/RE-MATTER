from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, JSON
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default="user", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Material(Base):
    __tablename__ = "materials"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String(80), unique=True, index=True, nullable=True)
    name = Column(String(150), nullable=False)
    category = Column(String(100), nullable=False)
    quantity = Column(Float, nullable=False)
    unit = Column(String(40), nullable=False)
    condition = Column(String(80))
    location = Column(String(200))
    availability_date = Column(String(30))
    status = Column(String(50), default="Available")
    source = Column(String(200))
    estimated_value = Column(Float, default=0)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Forecast(Base):
    __tablename__ = "forecasts"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String(80), unique=True, index=True, nullable=True)
    material_name = Column(String(150), nullable=False)
    category = Column(String(100))
    location = Column(String(200))
    planned_quantity = Column(Float, nullable=False)
    required_quantity = Column(Float, nullable=False)
    unit = Column(String(40), nullable=False)
    expected_date = Column(String(30))
    surplus_quantity = Column(Float, nullable=False)
    risk_level = Column(String(50), nullable=False)
    risk_reason = Column(Text)
    recommendation = Column(Text)
    result_type = Column(String(80))
    method = Column(String(120))
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Exchange(Base):
    __tablename__ = "exchanges"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String(80), unique=True, index=True, nullable=True)
    exchange_type = Column(String(80), default="material_exchange_proposal")
    supply_forecast_id = Column(String(80))
    demand_forecast_id = Column(String(80))
    material_name = Column(String(150), nullable=False)
    category = Column(String(100))
    quantity = Column(Float, nullable=False)
    unit = Column(String(40), nullable=False)
    source_location = Column(String(200), nullable=False)
    destination_location = Column(String(200), nullable=False)
    status = Column(String(50), default="Proposed")
    matching_basis = Column(JSON)
    history = Column(JSON)
    proposer_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    supplier_user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    seeker_user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
