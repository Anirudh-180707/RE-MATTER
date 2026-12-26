from datetime import datetime, timezone
from typing import Any
import re

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Material, Forecast, Exchange
from app.auth import (
    create_access_token, get_current_user, hash_password, user_out, verify_password,
)

router = APIRouter(prefix="/api", tags=["RE:MATTER API"])


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def public_id(prefix, value):
    return value.external_id or f"{prefix}-{value.id}"


def material_out(item, user=None):
    return {
        "id": public_id("MAT", item), "name": item.name, "category": item.category,
        "quantity": item.quantity, "unit": item.unit, "condition": item.condition,
        "location": item.location, "availabilityDate": item.availability_date or "",
        "status": item.status or "Available", "source": item.source or "",
        "estimatedValue": item.estimated_value or 0,
        "createdAt": item.created_at.isoformat() if item.created_at else None,
        "isLegacy": item.owner_id is None,
        "canEdit": bool(user and (item.owner_id == user.id or user.role == "admin")),
    }


def forecast_out(item, user=None):
    return {
        "id": public_id("FC", item), "materialName": item.material_name,
        "category": item.category or "Other", "location": item.location or "",
        "plannedQuantity": item.planned_quantity, "requiredQuantity": item.required_quantity,
        "unit": item.unit, "expectedDate": item.expected_date or "",
        "surplusQuantity": item.surplus_quantity, "riskLevel": item.risk_level,
        "riskReason": item.risk_reason or "", "recommendation": item.recommendation or "",
        "resultType": item.result_type or (
            "Potential Surplus" if item.surplus_quantity > 0 else
            "Potential Shortage" if item.surplus_quantity < 0 else "Balanced Requirement"
        ),
        "method": item.method or "Rule-based quantity comparison",
        "createdAt": item.created_at.isoformat() if item.created_at else None,
        "isLegacy": item.owner_id is None,
        "canEdit": bool(user and (item.owner_id == user.id or user.role == "admin")),
    }


def exchange_out(item, user=None):
    created = item.created_at.isoformat() if item.created_at else now_iso()
    history = item.history or [{"status": item.status or "Proposed", "action": "Proposal recorded", "timestamp": created}]
    return {
        "id": public_id("TX", item), "type": item.exchange_type or "material_exchange_proposal",
        "supplyForecastId": item.supply_forecast_id, "demandForecastId": item.demand_forecast_id,
        "materialName": item.material_name, "category": item.category or "",
        "quantity": item.quantity, "unit": item.unit, "sourceLocation": item.source_location,
        "destinationLocation": item.destination_location, "status": item.status or "Proposed",
        "matchingBasis": item.matching_basis or [], "createdAt": created,
        "updatedAt": item.updated_at.isoformat() if item.updated_at else created, "history": history,
        "isLegacy": item.proposer_id is None and item.supplier_user_id is None and item.seeker_user_id is None,
        "canManage": bool(user and (user.role == "admin" or user.id in (item.proposer_id, item.supplier_user_id, item.seeker_user_id))),
    }


def parse_id(value, prefix):
    value = str(value)
    if value.startswith(prefix + "-"):
        value = value[len(prefix) + 1:]
    try:
        return int(value)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid record ID")


def find_record_by_public_id(db: Session, model, value: str, prefix: str):
    # Public IDs are normally stored in external_id; also accept legacy numeric DB IDs.
    record = db.query(model).filter(model.external_id == str(value)).first()
    if record:
        return record
    numeric_id = parse_id(value, prefix)
    return db.query(model).filter(model.id == numeric_id).first()


def validate_text(data, key, required=True, maximum=200):
    value = data.get(key)
    if required and (not isinstance(value, str) or not value.strip()):
        raise HTTPException(status_code=422, detail=f"{key} is required")
    if value is not None and (not isinstance(value, str) or len(value) > maximum):
        raise HTTPException(status_code=422, detail=f"Invalid {key}")
    return value.strip() if isinstance(value, str) else value


def validate_number(data, key, minimum=None):
    try:
        value = float(data[key])
    except (KeyError, TypeError, ValueError):
        raise HTTPException(status_code=422, detail=f"{key} must be numeric")
    if not (value == value and abs(value) != float("inf")):
        raise HTTPException(status_code=422, detail=f"{key} must be finite")
    if minimum is not None and value < minimum:
        raise HTTPException(status_code=422, detail=f"{key} must be at least {minimum}")
    return value


def require_owner_or_admin(record, user: User, owner_field="owner_id"):
    owner_id = getattr(record, owner_field)
    if owner_id is None:
        raise HTTPException(status_code=403, detail="Legacy records are shared and read-only")
    if owner_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="You do not own this record")


def find_forecast(db: Session, public_value: str):
    item = db.query(Forecast).filter(Forecast.external_id == public_value).first()
    if item:
        return item
    try:
        numeric = parse_id(public_value, "FC")
        return db.query(Forecast).filter(Forecast.id == numeric).first()
    except HTTPException:
        return None


# AUTHENTICATION
@router.post("/auth/register", status_code=201)
def register(data: dict[str, Any], db: Session = Depends(get_db)):
    name = validate_text(data, "name", maximum=120)
    email = validate_text(data, "email", maximum=255).lower()
    password = data.get("password")
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        raise HTTPException(status_code=422, detail="Enter a valid email address")
    if not isinstance(password, str) or len(password) < 8 or len(password) > 128:
        raise HTTPException(status_code=422, detail="Password must contain 8 to 128 characters")
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    # Public registration always creates a normal user. Admin roles must be assigned out of band.
    user = User(name=name, email=email, password_hash=hash_password(password), role="user")
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"accessToken": create_access_token(user), "tokenType": "bearer", "user": user_out(user)}


@router.post("/auth/login")
def login(data: dict[str, Any], db: Session = Depends(get_db)):
    email = data.get("email")
    password = data.get("password")
    if not isinstance(email, str) or not isinstance(password, str):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    user = db.query(User).filter(User.email == email.strip().lower()).first()
    if user is None or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return {"accessToken": create_access_token(user), "tokenType": "bearer", "user": user_out(user)}


@router.get("/auth/me")
def current_account(user: User = Depends(get_current_user)):
    return user_out(user)


# MATERIALS: listings are public to authenticated marketplace users; writes are owner-only.
@router.get("/materials")
def list_materials(search: str | None = None, status: str | None = None,
                   category: str | None = None, db: Session = Depends(get_db),
                   user: User = Depends(get_current_user)):
    query = db.query(Material)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(or_(Material.name.ilike(term), Material.location.ilike(term),
                                 Material.category.ilike(term), Material.source.ilike(term)))
    if status:
        query = query.filter(Material.status == status)
    if category:
        query = query.filter(Material.category == category)
    return [material_out(x, user) for x in query.order_by(Material.id.desc()).all()]


@router.post("/materials", status_code=201)
def create_material(data: dict[str, Any], db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    external_id = data.get("id")
    if external_id:
        existing = db.query(Material).filter(Material.external_id == external_id).first()
        if existing:
            if existing.owner_id == user.id:
                return material_out(existing, user)
            raise HTTPException(status_code=409, detail="This material ID is already in use")
    item = Material(
        external_id=external_id, owner_id=user.id,
        name=validate_text(data, "name", maximum=150), category=validate_text(data, "category", maximum=100),
        quantity=validate_number(data, "quantity", 0.000001), unit=validate_text(data, "unit", maximum=40),
        condition=validate_text(data, "condition", False, 80), location=validate_text(data, "location", maximum=200),
        availability_date=data.get("availabilityDate"), status=data.get("status") or "Available",
        source=data.get("source") or "", estimated_value=validate_number(data, "estimatedValue", 0) if "estimatedValue" in data else 0,
    )
    db.add(item); db.commit(); db.refresh(item)
    return material_out(item, user)


@router.put("/materials/{item_id}")
def update_material(item_id: str, data: dict[str, Any], db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = find_record_by_public_id(db, Material, item_id, "MAT")
    if not item:
        raise HTTPException(404, "Material not found")
    require_owner_or_admin(item, user)
    mapping = {"name": "name", "category": "category", "quantity": "quantity", "unit": "unit",
               "condition": "condition", "location": "location", "availabilityDate": "availability_date",
               "status": "status", "source": "source", "estimatedValue": "estimated_value"}
    for key, attr in mapping.items():
        if key not in data:
            continue
        if key in ("quantity", "estimatedValue"):
            value = validate_number(data, key, 0 if key == "estimatedValue" else 0.000001)
        else:
            value = validate_text(data, key, required=(key in ("name", "category", "unit", "location")), maximum=200)
        setattr(item, attr, value)
    db.commit(); db.refresh(item)
    return material_out(item, user)


@router.delete("/materials/{item_id}")
def delete_material(item_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = find_record_by_public_id(db, Material, item_id, "MAT")
    if not item:
        raise HTTPException(404, "Material not found")
    require_owner_or_admin(item, user)
    db.delete(item); db.commit()
    return {"success": True, "id": item_id}


# FORECASTS: visible for matching; only owners can remove their forecasts.
@router.get("/forecasts")
def list_forecasts(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [forecast_out(x, user) for x in db.query(Forecast).order_by(Forecast.id.desc()).all()]


@router.post("/forecasts", status_code=201)
def create_forecast(data: dict[str, Any], db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    planned = validate_number(data, "plannedQuantity", 0.000001)
    required = validate_number(data, "requiredQuantity", 0)
    external_id = data.get("id")
    if external_id:
        existing = db.query(Forecast).filter(Forecast.external_id == external_id).first()
        if existing:
            if existing.owner_id == user.id:
                return forecast_out(existing, user)
            raise HTTPException(status_code=409, detail="This forecast ID is already in use")
    item = Forecast(
        external_id=external_id, owner_id=user.id,
        material_name=validate_text(data, "materialName", maximum=150), category=data.get("category") or "Other",
        location=validate_text(data, "location", maximum=200), planned_quantity=planned,
        required_quantity=required, unit=validate_text(data, "unit", maximum=40),
        expected_date=data.get("expectedDate") or "", surplus_quantity=planned-required,
        risk_level=data.get("riskLevel") or "Low", risk_reason=data.get("riskReason") or "",
        recommendation=data.get("recommendation") or "", result_type=data.get("resultType") or "",
        method=data.get("method") or "Rule-based quantity comparison",
    )
    db.add(item); db.commit(); db.refresh(item)
    return forecast_out(item, user)


@router.delete("/forecasts/{forecast_id}")
def delete_forecast(forecast_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = find_record_by_public_id(db, Forecast, forecast_id, "FC")
    if not item:
        raise HTTPException(404, "Forecast not found")
    require_owner_or_admin(item, user)
    db.delete(item); db.commit()
    return {"success": True, "id": forecast_id}


# EXCHANGES: the creator and both forecast owners are participants.
@router.get("/exchanges")
def list_exchanges(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    query = db.query(Exchange).filter(or_(
        (Exchange.proposer_id.is_(None) & Exchange.supplier_user_id.is_(None) & Exchange.seeker_user_id.is_(None)),
        Exchange.proposer_id == user.id, Exchange.supplier_user_id == user.id, Exchange.seeker_user_id == user.id,
    ))
    return [exchange_out(x, user) for x in query.order_by(Exchange.id.desc()).all()]


@router.post("/exchanges", status_code=201)
def create_exchange(data: dict[str, Any], db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    external_id = data.get("id")
    if external_id:
        existing = db.query(Exchange).filter(Exchange.external_id == external_id).first()
        if existing:
            if user.id in (existing.proposer_id, existing.supplier_user_id, existing.seeker_user_id):
                return exchange_out(existing, user)
            raise HTTPException(status_code=409, detail="This exchange ID is already in use")
    supply_id = str(data.get("supplyForecastId") or "")
    demand_id = str(data.get("demandForecastId") or "")
    if not supply_id or not demand_id:
        raise HTTPException(422, "Supply and demand forecast IDs are required")
    supply = find_forecast(db, supply_id)
    demand = find_forecast(db, demand_id)
    if supply is None or demand is None:
        raise HTTPException(404, "A referenced forecast was not found")
    if user.id not in (supply.owner_id, demand.owner_id):
        raise HTTPException(403, "You must own the supply or demand forecast to propose this exchange")
    duplicate = db.query(Exchange).filter(Exchange.supply_forecast_id == supply_id,
                                         Exchange.demand_forecast_id == demand_id,
                                         Exchange.status != "Cancelled").first()
    if duplicate:
        raise HTTPException(409, "An exchange proposal already exists for this match")
    item = Exchange(
        external_id=external_id, exchange_type="material_exchange_proposal",
        supply_forecast_id=supply_id, demand_forecast_id=demand_id,
        material_name=validate_text(data, "materialName", maximum=150), category=data.get("category") or "",
        quantity=validate_number(data, "quantity", 0.000001), unit=validate_text(data, "unit", maximum=40),
        source_location=validate_text(data, "sourceLocation", maximum=200),
        destination_location=validate_text(data, "destinationLocation", maximum=200), status="Proposed",
        matching_basis=data.get("matchingBasis") or [],
        history=[{"status": "Proposed", "action": "Proposal created", "timestamp": now_iso()}],
        proposer_id=user.id, supplier_user_id=supply.owner_id, seeker_user_id=demand.owner_id,
    )
    db.add(item); db.commit(); db.refresh(item)
    return exchange_out(item, user)


@router.post("/exchanges/{exchange_id}/transition")
def transition_exchange(exchange_id: str, data: dict[str, Any], db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = find_record_by_public_id(db, Exchange, exchange_id, "TX")
    if not item:
        raise HTTPException(404, "Exchange not found")
    if item.proposer_id is None and item.supplier_user_id is None and item.seeker_user_id is None:
        raise HTTPException(403, "Legacy exchanges are read-only")
    if user.role != "admin" and user.id not in (item.proposer_id, item.supplier_user_id, item.seeker_user_id):
        raise HTTPException(403, "You are not a participant in this exchange")
    transitions = {"Proposed": "Accepted", "Accepted": "In Transit", "In Transit": "Completed"}
    target = data.get("status")
    if transitions.get(item.status) != target:
        raise HTTPException(409, f"Invalid exchange transition from {item.status} to {target}")
    actions = {"Accepted": "Proposal accepted", "In Transit": "Transfer marked in transit", "Completed": "Delivery confirmed"}
    timestamp = now_iso()
    item.history = list(item.history or []) + [{"status": target, "action": actions[target], "timestamp": timestamp}]
    item.status = target
    item.updated_at = datetime.now(timezone.utc)
    db.commit(); db.refresh(item)
    return exchange_out(item, user)


# IMPACT: aggregate shared legacy data plus this account's own data/transactions.
@router.get("/impact")
def impact_summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    materials = db.query(Material).filter(or_(Material.owner_id.is_(None), Material.owner_id == user.id)).all()
    forecasts = db.query(Forecast).filter(or_(Forecast.owner_id.is_(None), Forecast.owner_id == user.id)).all()
    exchanges = db.query(Exchange).filter(or_(
        (Exchange.proposer_id.is_(None) & Exchange.supplier_user_id.is_(None) & Exchange.seeker_user_id.is_(None)),
        Exchange.proposer_id == user.id, Exchange.supplier_user_id == user.id, Exchange.seeker_user_id == user.id,
    )).all()

    def grouped(rows, value_key):
        totals = {}
        for row in rows:
            unit = getattr(row, "unit", None) or "unspecified"
            totals[unit] = totals.get(unit, 0) + float(getattr(row, value_key) or 0)
        return [{"unit": unit, "quantity": quantity} for unit, quantity in sorted(totals.items())]

    return {
        "materials": len(materials), "availableMaterials": sum(1 for x in materials if x.status == "Available"),
        "forecasts": len(forecasts), "surplusForecasts": sum(1 for x in forecasts if x.surplus_quantity > 0),
        "shortageForecasts": sum(1 for x in forecasts if x.surplus_quantity < 0),
        "exchanges": len(exchanges), "completedExchanges": sum(1 for x in exchanges if x.status == "Completed"),
        "potentialSurplusByUnit": grouped([x for x in forecasts if x.surplus_quantity > 0], "surplus_quantity"),
        "completedTransfersByUnit": grouped([x for x in exchanges if x.status == "Completed"], "quantity"),
    }


# The old endpoints are intentionally disabled. Client sync must use individual owner-scoped CRUD APIs.
@router.post("/sync/import")
def disabled_legacy_import(user: User = Depends(get_current_user)):
    raise HTTPException(status_code=410, detail="Bulk legacy import is disabled. Existing database records are preserved as shared read-only records.")


@router.put("/sync/snapshot")
def disabled_global_snapshot(data: dict[str, Any], user: User = Depends(get_current_user)):
    raise HTTPException(status_code=410, detail="Global snapshot replacement is disabled. Use owner-scoped record APIs.")
