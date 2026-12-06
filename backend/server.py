from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import asyncio
import logging
import os
import re
import uuid
from datetime import datetime, timedelta, timezone
from typing import List, Optional

import bcrypt
import jwt
from fastapi import Depends, FastAPI, APIRouter, HTTPException, Request, Response
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from pymongo import ReturnDocument
from starlette.middleware.cors import CORSMiddleware

from emailer import send_quote_emails, send_quote_reply
from orderdata import ORDER_FORMATS, ORDER_DISHES, find_format, find_dish, compute_estimate, get_catalog

import stripe

import json
import csv
import io
from fastapi.responses import StreamingResponse

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
ALLOWED_SERVICES = {"catering", "food_truck", "pop_up", "event"}
ALLOWED_EVENT_TYPES = {"corporate", "office_lunch", "christmas", "summer_fest", "festival", "conference"}
QUOTE_STATUSES = {"new", "in_progress", "done", "archived"}
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_HOURS = 12
MAX_ATTEMPTS = 5
LOCK_MINUTES = 15

# Rate limiting: simple in-process store {key: (count, window_start)}.
# Resets on restart and does not work across multiple workers — replace with
# Redis if the app ever runs with more than one uvicorn process.
_RATE_STORE: dict = {}
RATE_LIMIT_WINDOW = 60   # seconds
RATE_LIMIT_MAX = 10      # requests per window per IP

def _check_rate_limit(key: str) -> None:
    now = datetime.now(timezone.utc).timestamp()
    entry = _RATE_STORE.get(key)
    if entry:
        count, window_start = entry
        if now - window_start < RATE_LIMIT_WINDOW:
            if count >= RATE_LIMIT_MAX:
                raise HTTPException(status_code=429, detail="Too many requests. Please try again later.")
            _RATE_STORE[key] = (count + 1, window_start)
        else:
            _RATE_STORE[key] = (1, now)
    else:
        _RATE_STORE[key] = (1, now)
    if len(_RATE_STORE) > 50000:
        _RATE_STORE.clear()

# Allowed frontend origins for redirect URL validation
_ALLOWED_ORIGINS: list = []

def _get_allowed_origins() -> list:
    if _ALLOWED_ORIGINS:
        return _ALLOWED_ORIGINS
    raw = os.environ.get("CORS_ORIGINS", "")
    frontend = os.environ.get("FRONTEND_URL", "")
    origins = [o.strip().rstrip("/") for o in raw.split(",") if o.strip() and o.strip() != "*"]
    if frontend:
        origins.append(frontend.rstrip("/"))
    result = list(set(origins))
    _ALLOWED_ORIGINS.extend(result)
    return _ALLOWED_ORIGINS


class QuoteRequestCreate(BaseModel):
    service: str
    event_type: str
    date: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    location: Optional[str] = None
    guests: Optional[int] = None
    cuisine: Optional[str] = None
    dietary: List[str] = Field(default_factory=list)
    budget: Optional[str] = None
    name: str
    company: Optional[str] = None
    email: str
    phone: Optional[str] = None
    message: Optional[str] = None
    language: str = "de"


class QuoteRequest(QuoteRequestCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "new"
    notes: List[dict] = Field(default_factory=list)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class LoginInput(BaseModel):
    email: str
    password: str


class QuoteStatusUpdate(BaseModel):
    status: str


# ---------- auth helpers ----------

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_HOURS),
        "type": "access",
    }
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    if payload.get("type") != "access":
        raise HTTPException(status_code=401, detail="Invalid token type")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def seed_admin():
    admin_email = os.environ["ADMIN_EMAIL"].strip().lower()
    admin_password = os.environ["ADMIN_PASSWORD"]
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Admin",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    elif not verify_password(admin_password, existing["password_hash"]):
        logger.warning("ADMIN_PASSWORD in .env differs from stored hash — updating stored password.")
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}},
        )


# ---------- auth endpoints ----------

@api_router.post("/auth/login")
async def login(payload: LoginInput, request: Request, response: Response):
    email = payload.email.strip().lower()
    identifier = f"{request.client.host if request.client else 'unknown'}:{email}"
    now = datetime.now(timezone.utc)
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt and attempt.get("count", 0) >= MAX_ATTEMPTS:
        locked_until = attempt.get("locked_until")
        if locked_until and datetime.fromisoformat(locked_until) > now:
            raise HTTPException(status_code=429, detail="Too many failed attempts. Try again later.")
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        await db.login_attempts.update_one(
            {"identifier": identifier},
            {
                "$inc": {"count": 1},
                "$set": {
                    "identifier": identifier,
                    "locked_until": (now + timedelta(minutes=LOCK_MINUTES)).isoformat(),
                },
            },
            upsert=True,
        )
        raise HTTPException(status_code=401, detail="Invalid credentials")
    await db.login_attempts.delete_one({"identifier": identifier})
    response.set_cookie(
        key="access_token",
        value=create_access_token(user["id"], email),
        httponly=True,
        secure=True,
        samesite="none",
        max_age=ACCESS_TOKEN_HOURS * 3600,
        path="/",
    )
    return {"id": user["id"], "email": email, "name": user.get("name"), "role": user.get("role", "admin")}


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"status": "ok"}


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


# ---------- public endpoints ----------

@api_router.get("/")
async def root():
    return {"message": "Esskultur EW API"}


@api_router.post("/quotes", response_model=QuoteRequest, status_code=201)
async def create_quote(payload: QuoteRequestCreate, request: Request):
    _check_rate_limit(f"quote:{request.client.host if request.client else 'unknown'}")
    if payload.service not in ALLOWED_SERVICES:
        raise HTTPException(status_code=422, detail="Invalid service")
    if payload.event_type not in ALLOWED_EVENT_TYPES:
        raise HTTPException(status_code=422, detail="Invalid event type")
    if not payload.name.strip():
        raise HTTPException(status_code=422, detail="Name is required")
    if not EMAIL_RE.match(payload.email or ""):
        raise HTTPException(status_code=422, detail="Valid email is required")
    if payload.guests is not None and not (1 <= payload.guests <= 100000):
        raise HTTPException(status_code=422, detail="Guest count out of range")
    quote = QuoteRequest(**payload.model_dump())
    await db.quote_requests.insert_one(quote.model_dump())
    if os.environ.get("EMAIL_ENABLED") == "true":
        asyncio.create_task(send_quote_emails(quote.model_dump()))
    return quote



# ---------- admin endpoints ----------

class NoteInput(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


class BulkInput(BaseModel):
    ids: List[str] = Field(min_length=1, max_length=500)
    action: str


class ReplyInput(BaseModel):
    subject: str = Field(min_length=1, max_length=200)
    message: str = Field(min_length=1, max_length=5000)


# Static-path routes MUST come before /{quote_id} to avoid being shadowed
@api_router.get("/quotes/stats")
async def quote_stats(user: dict = Depends(get_current_user)):
    week_ago = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    total = await db.quote_requests.count_documents({})
    new_count = await db.quote_requests.count_documents({"status": "new"})
    this_week = await db.quote_requests.count_documents({"created_at": {"$gte": week_ago}})
    by_service_docs = await db.quote_requests.aggregate([
        {"$group": {"_id": "$service", "count": {"$sum": 1}}}
    ]).to_list(None)
    by_service = {doc["_id"]: doc["count"] for doc in by_service_docs if doc["_id"]}
    return {"total": total, "new": new_count, "this_week": this_week, "by_service": by_service}


@api_router.get("/quotes/export.csv")
async def export_quotes(user: dict = Depends(get_current_user)):
    rows = await db.quote_requests.find({}, {"_id": 0, "notes": 0}).sort("created_at", -1).to_list(None)
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow([
        "Erstellt", "Status", "Leistung", "Event-Art", "Datum", "Beginn", "Ende",
        "Ort", "Gäste", "Kulinarik", "Präferenzen", "Budget", "Name", "Firma",
        "E-Mail", "Telefon", "Nachricht", "Sprache",
    ])
    for q in rows:
        writer.writerow([
            q.get("created_at"), q.get("status"), q.get("service"), q.get("event_type"),
            q.get("date"), q.get("start_time"), q.get("end_time"), q.get("location"),
            q.get("guests"), q.get("cuisine"), ", ".join(q.get("dietary") or []),
            q.get("budget"), q.get("name"), q.get("company"), q.get("email"),
            q.get("phone"), q.get("message"), q.get("language"),
        ])
    return Response(
        content="﻿" + buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=esskultur-anfragen.csv"},
    )


@api_router.post("/quotes/bulk")
async def bulk_quotes(payload: BulkInput, user: dict = Depends(get_current_user)):
    if payload.action == "delete":
        result = await db.quote_requests.delete_many({"id": {"$in": payload.ids}})
        return {"deleted": result.deleted_count}
    if payload.action in QUOTE_STATUSES:
        result = await db.quote_requests.update_many(
            {"id": {"$in": payload.ids}}, {"$set": {"status": payload.action}}
        )
        return {"updated": result.modified_count}
    raise HTTPException(status_code=422, detail="Invalid action")


@api_router.get("/quotes", response_model=List[QuoteRequest])
async def list_quotes(user: dict = Depends(get_current_user)):
    return await db.quote_requests.find({}, {"_id": 0}).sort("created_at", -1).to_list(None)


@api_router.patch("/quotes/{quote_id}", response_model=QuoteRequest)
async def update_quote_status(quote_id: str, payload: QuoteStatusUpdate, user: dict = Depends(get_current_user)):
    if payload.status not in QUOTE_STATUSES:
        raise HTTPException(status_code=422, detail="Invalid status")
    updated = await db.quote_requests.find_one_and_update(
        {"id": quote_id},
        {"$set": {"status": payload.status}},
        projection={"_id": 0},
        return_document=ReturnDocument.AFTER,
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Quote not found")
    return updated


@api_router.delete("/quotes/{quote_id}", status_code=204)
async def delete_quote(quote_id: str, user: dict = Depends(get_current_user)):
    result = await db.quote_requests.delete_one({"id": quote_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Quote not found")
    return None



@api_router.post("/quotes/{quote_id}/notes", status_code=201)
async def add_quote_note(quote_id: str, payload: NoteInput, user: dict = Depends(get_current_user)):
    note = {
        "text": payload.text,
        "by": user.get("email"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    result = await db.quote_requests.update_one({"id": quote_id}, {"$push": {"notes": note}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Quote not found")
    return note


@api_router.post("/quotes/{quote_id}/reply")
async def reply_to_quote(quote_id: str, payload: ReplyInput, user: dict = Depends(get_current_user)):
    q = await db.quote_requests.find_one({"id": quote_id}, {"_id": 0})
    if not q:
        raise HTTPException(status_code=404, detail="Quote not found")
    if not EMAIL_RE.match(q.get("email") or ""):
        raise HTTPException(status_code=422, detail="Customer email invalid")
    if os.environ.get("EMAIL_ENABLED") != "true":
        raise HTTPException(status_code=403, detail="E-Mail-Versand ist derzeit deaktiviert (Testphase)")
    try:
        await send_quote_reply(q, payload.subject, payload.message)
    except Exception as e:
        logger.error(f"Reply email failed for quote {quote_id}: {e}")
        raise HTTPException(status_code=500, detail="Email could not be sent")
    note = {
        "text": f"E-Mail an Kunden gesendet: {payload.subject}",
        "by": user.get("email"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.quote_requests.update_one({"id": quote_id}, {"$push": {"notes": note}})
    return {"status": "sent"}


# ---------- online orders + 30% deposit (Stripe) ----------

stripe.api_key = os.environ.get("STRIPE_SECRET_KEY", "")
STRIPE_WEBHOOK_SECRET = os.environ.get("STRIPE_WEBHOOK_SECRET", "")
ORDER_STATUSES = ["requested", "confirmed", "deposit_pending", "paid", "in_prep", "done", "cancelled"]
DEPOSIT_RATE = 0.30


class OrderItemInput(BaseModel):
    dish_id: str
    qty: int = Field(1, ge=1, le=10)
    note: Optional[str] = Field(None, max_length=500)
    allergen_flag: bool = False


class OrderCreate(BaseModel):
    format: str
    guests: int = Field(ge=5, le=10000)
    items: List[OrderItemInput] = Field(default_factory=list, max_length=50)
    name: str = Field(min_length=2, max_length=120)
    email: str
    phone: Optional[str] = None
    company: Optional[str] = None
    date: Optional[str] = None
    location: Optional[str] = None
    message: Optional[str] = Field(None, max_length=2000)


class OrderAdminUpdate(BaseModel):
    status: Optional[str] = None
    final_total: Optional[float] = Field(None, gt=0, le=1000000)
    origin_url: Optional[str] = None


@api_router.get("/order-menu")
async def order_menu():
    catalog = await get_catalog(db)
    return {"formats": catalog["formats"], "dishes": catalog["dishes"], "deposit_rate": DEPOSIT_RATE}


class CatalogFormatUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=80)
    desc: Optional[str] = Field(None, max_length=300)
    base_pp: Optional[float] = Field(None, gt=0, le=1000)


class CatalogDishUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=80)
    desc: Optional[str] = Field(None, max_length=300)
    pp: Optional[float] = Field(None, gt=0, le=1000)
    allergens: Optional[List[str]] = Field(None, max_length=20)
    tags: Optional[List[str]] = Field(None, max_length=10)


async def _update_catalog_item(kind: str, item_id: str, patch: dict):
    catalog = await get_catalog(db)
    items = catalog[kind]
    target = next((it for it in items if it["id"] == item_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Item not found")
    target.update(patch)
    await db.order_catalog.update_one({"key": "catalog"}, {"$set": {kind: items}})
    return target


@api_router.put("/order-catalog/formats/{format_id}")
async def update_catalog_format(format_id: str, payload: CatalogFormatUpdate, user: dict = Depends(get_current_user)):
    patch = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not patch:
        raise HTTPException(status_code=422, detail="Nothing to update")
    return await _update_catalog_item("formats", format_id, patch)


@api_router.put("/order-catalog/dishes/{dish_id}")
async def update_catalog_dish(dish_id: str, payload: CatalogDishUpdate, user: dict = Depends(get_current_user)):
    patch = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not patch:
        raise HTTPException(status_code=422, detail="Nothing to update")
    return await _update_catalog_item("dishes", dish_id, patch)


@api_router.post("/orders", status_code=201)
async def create_order(payload: OrderCreate, request: Request):
    _check_rate_limit(f"order:{request.client.host if request.client else 'unknown'}")
    catalog = await get_catalog(db)
    if not find_format(payload.format, catalog["formats"]):
        raise HTTPException(status_code=422, detail="Invalid format")
    if not EMAIL_RE.match(payload.email or ""):
        raise HTTPException(status_code=422, detail="Valid email is required")
    items = []
    for it in payload.items:
        dish = find_dish(it.dish_id, catalog["dishes"])
        if not dish:
            raise HTTPException(status_code=422, detail=f"Unknown dish: {it.dish_id}")
        items.append({
            "dish_id": dish["id"],
            "name": dish["name"],
            "pp": dish["pp"],
            "qty": it.qty,
            "note": it.note,
            "allergen_flag": it.allergen_flag,
        })
    now = datetime.now(timezone.utc).isoformat()
    order = {
        "id": str(uuid.uuid4()),
        "status": "requested",
        "format": payload.format,
        "guests": payload.guests,
        "items": items,
        "estimate": compute_estimate(payload.format, payload.guests, [i.model_dump() for i in payload.items], catalog["formats"], catalog["dishes"]),
        "final_total": None,
        "deposit_amount": None,
        "stripe_session_id": None,
        "payment_url": None,
        "payment_status": "none",
        "name": payload.name.strip(),
        "company": payload.company,
        "email": payload.email.strip(),
        "phone": payload.phone,
        "date": payload.date,
        "location": payload.location,
        "message": payload.message,
        "notes": [],
        "created_at": now,
        "updated_at": now,
    }
    await db.orders.insert_one(order)
    order.pop("_id", None)
    return order


@api_router.get("/orders")
async def list_orders(user: dict = Depends(get_current_user)):
    return await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(None)


def _create_deposit_session(order_id: str, deposit: float, origin: str):
    kwargs = dict(
        line_items=[{
            "price_data": {
                "currency": "eur",
                "unit_amount": int(round(deposit * 100)),
                "product_data": {"name": f"Anzahlung 30% — Esskultur EW Bestellung {order_id[:8]}"},
            },
            "quantity": 1,
        }],
        mode="payment",
        payment_method_types=["card", "sepa_debit"],
        success_url=f"{origin}/bestellen/zahlung-erfolgt?session_id={{CHECKOUT_SESSION_ID}}",
        cancel_url=f"{origin}/bestellen/zahlung-abgebrochen",
        metadata={"order_id": order_id},
    )
    try:
        return stripe.checkout.Session.create(
            **kwargs, automatic_tax={"enabled": True}, billing_address_collection="required"
        )
    except stripe.error.StripeError as e:
        logger.warning(f"automatic_tax unavailable in sandbox, falling back to plain session: {e}")
        return stripe.checkout.Session.create(**kwargs)


@api_router.patch("/orders/{order_id}")
async def update_order(order_id: str, payload: OrderAdminUpdate, user: dict = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    now = datetime.now(timezone.utc).isoformat()
    updates = {"updated_at": now}
    if payload.final_total is not None:
        updates["final_total"] = round(payload.final_total, 2)
    if payload.status is not None:
        if payload.status not in ORDER_STATUSES:
            raise HTTPException(status_code=422, detail="Invalid status")
        updates["status"] = payload.status

    if payload.final_total is not None and not order.get("stripe_session_id"):
        origin = (payload.origin_url or "").rstrip("/")
        allowed = _get_allowed_origins()
        if not origin.startswith("http"):
            raise HTTPException(status_code=422, detail="origin_url required to create payment link")
        if allowed and origin not in allowed:
            raise HTTPException(status_code=422, detail="origin_url not in allowed origins")
        deposit = round(payload.final_total * DEPOSIT_RATE, 2)
        try:
            session = _create_deposit_session(order_id, deposit, origin)
        except stripe.error.StripeError as e:
            logger.error(f"Stripe session creation failed for order {order_id}: {e}")
            raise HTTPException(status_code=502, detail="Stripe checkout could not be created")
        updates.update({
            "status": "deposit_pending",
            "deposit_amount": deposit,
            "stripe_session_id": session["id"],
            "payment_url": session["url"],
            "payment_status": "pending",
        })
        await db.payment_transactions.insert_one({
            "session_id": session["id"],
            "order_id": order_id,
            "amount": deposit,
            "currency": "eur",
            "status": "initiated",
            "payment_status": "pending",
            "created_at": now,
            "updated_at": now,
        })

    if len(updates) > 1:
        await db.orders.update_one({"id": order_id}, {"$set": updates})
    if payload.status == "cancelled" and order.get("payment_status") == "paid":
        await db.orders.update_one(
            {"id": order_id},
            {"$push": {"notes": {
                "text": "Storniert — Anzahlung bitte manuell im Stripe-Dashboard erstatten.",
                "by": "system",
                "created_at": now,
            }}},
        )
    return await db.orders.find_one({"id": order_id}, {"_id": 0})


async def _mark_order_paid(session_id: str):
    now = datetime.now(timezone.utc).isoformat()
    await db.orders.update_one(
        {"stripe_session_id": session_id, "payment_status": {"$ne": "paid"}},
        {
            "$set": {"status": "paid", "payment_status": "paid", "updated_at": now},
            "$push": {"notes": {"text": "Anzahlung bezahlt (Stripe)", "by": "stripe", "created_at": now}},
        },
    )
    await db.payment_transactions.update_one(
        {"session_id": session_id, "payment_status": {"$ne": "paid"}},
        {"$set": {"status": "completed", "payment_status": "paid", "updated_at": now}},
    )


@api_router.get("/orders/pay-status/{session_id}")
async def order_pay_status(session_id: str):
    order = await db.orders.find_one(
        {"stripe_session_id": session_id},
        {"_id": 0, "status": 1, "payment_status": 1, "deposit_amount": 1},
    )
    if not order:
        raise HTTPException(status_code=404, detail="Not found")
    if order["payment_status"] != "paid":
        try:
            s = stripe.checkout.Session.retrieve(session_id)
            if s.payment_status == "paid" or s.status == "complete":
                await _mark_order_paid(session_id)
                order = await db.orders.find_one(
                    {"stripe_session_id": session_id},
                    {"_id": 0, "status": 1, "payment_status": 1, "deposit_amount": 1},
                )
        except stripe.error.StripeError:
            pass
    return {
        "status": order["status"],
        "payment_status": order["payment_status"],
        "deposit_amount": order.get("deposit_amount"),
    }


@api_router.post("/stripe/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")
    try:
        event = stripe.Webhook.construct_event(payload, sig, STRIPE_WEBHOOK_SECRET)
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")
    obj, t = event["data"]["object"], event["type"]
    if t in ("checkout.session.completed", "checkout.session.async_payment_succeeded"):
        await _mark_order_paid(obj["id"])
    elif t == "checkout.session.async_payment_failed":
        await db.orders.update_one(
            {"stripe_session_id": obj["id"]},
            {"$set": {"payment_status": "failed", "updated_at": datetime.now(timezone.utc).isoformat()}},
        )
    return {"status": "ok"}


ALLOWED_THEMES = {"none", "christmas", "newyear", "easter", "halloween", "oktoberfest"}


@api_router.get("/settings")
async def get_settings():
    doc = await db.settings.find_one({"_id": "global"})
    return {"festival_theme": (doc or {}).get("festival_theme", "none")}


class SettingsPatch(BaseModel):
    festival_theme: Optional[str] = None


@api_router.patch("/settings")
async def patch_settings(payload: SettingsPatch, user: dict = Depends(get_current_user)):
    if payload.festival_theme is not None and payload.festival_theme not in ALLOWED_THEMES:
        raise HTTPException(status_code=422, detail="Invalid festival_theme")
    update: dict = {}
    if payload.festival_theme is not None:
        update["festival_theme"] = payload.festival_theme
    if update:
        await db.settings.update_one({"_id": "global"}, {"$set": update}, upsert=True)
    return {"ok": True}


app.include_router(api_router)

_cors_origins = _get_allowed_origins() or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=_cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")
    await db.order_catalog.create_index("key", unique=True)
    await get_catalog(db)
    await seed_admin()


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
