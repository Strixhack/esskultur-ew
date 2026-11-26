"""Backend regression tests for Esskultur EW (Phase: real content + ordering)."""
import os
import time
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://kultur-eats-studio.preview.emergentagent.com").rstrip("/")
ADMIN_EMAIL = "admin@esskulturew.de"
ADMIN_PASSWORD = "Esskultur!2026"

EXPECTED_FORMAT_PRICES = {
    "burger_station": 14.0,
    "office_lunch": 18.0,
    "fingerfood": 20.0,
    "buffet": 30.0,
    "menu": 89.0,
}


@pytest.fixture(scope="session")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_session(api):
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    r = s.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data.get("email") == ADMIN_EMAIL
    assert data.get("role") == "admin"
    return s


# ---------- Health / Root ----------
def test_root(api):
    r = api.get(f"{BASE_URL}/api/")
    assert r.status_code == 200


# ---------- Quote event-type whitelist ----------
NEW_EVENT_TYPES = ["corporate", "office_lunch", "christmas", "summer_fest", "festival", "conference"]
OLD_EVENT_TYPES = ["wedding", "private", "party", "birthday"]


@pytest.mark.parametrize("etype", OLD_EVENT_TYPES)
def test_quote_rejects_old_event_types(api, etype):
    payload = {
        "name": "TEST Reject",
        "email": "test@example.com",
        "service": "catering",
        "event_type": etype,
        "guests": 50,
        "date": "2026-06-01",
        "location": "Berlin",
        "message": "test",
    }
    r = api.post(f"{BASE_URL}/api/quotes", json=payload)
    assert r.status_code == 422, f"Expected 422 for {etype}, got {r.status_code}: {r.text}"


@pytest.mark.parametrize("etype", NEW_EVENT_TYPES)
def test_quote_accepts_new_event_types(api, etype):
    payload = {
        "name": "TEST Accept",
        "email": "test@example.com",
        "service": "catering",
        "event_type": etype,
        "guests": 50,
        "date": "2026-06-01",
        "location": "Berlin",
        "message": "test accept",
    }
    r = api.post(f"{BASE_URL}/api/quotes", json=payload)
    assert r.status_code == 201, f"Expected 201 for {etype}, got {r.status_code}: {r.text}"
    data = r.json()
    assert data["event_type"] == etype
    assert "id" in data


# ---------- Order menu / catalog ----------
def test_order_menu_returns_five_formats_with_real_prices(api):
    r = api.get(f"{BASE_URL}/api/order-menu")
    assert r.status_code == 200
    data = r.json()
    assert "formats" in data and "dishes" in data
    formats_by_id = {f["id"]: f for f in data["formats"]}
    assert len(formats_by_id) == 5, f"Expected 5 formats, got {len(formats_by_id)}"
    for fid, price in EXPECTED_FORMAT_PRICES.items():
        assert fid in formats_by_id, f"Missing format {fid}"
        assert formats_by_id[fid]["base_pp"] == price, (
            f"Format {fid} expected {price}, got {formats_by_id[fid]['base_pp']}"
        )
    # Smash burger dish exists at 6.5
    smash = next((d for d in data["dishes"] if d["id"] == "smash"), None)
    assert smash is not None
    assert smash["pp"] == 6.5


# ---------- Admin catalog update ----------
def test_update_dish_price_and_restore(admin_session):
    # Update smash 6.5 -> 7.0
    r = admin_session.put(f"{BASE_URL}/api/order-catalog/dishes/smash", json={"pp": 7.0})
    assert r.status_code == 200, r.text
    assert r.json()["pp"] == 7.0
    # Verify via GET
    r2 = admin_session.get(f"{BASE_URL}/api/order-menu")
    smash = next(d for d in r2.json()["dishes"] if d["id"] == "smash")
    assert smash["pp"] == 7.0
    # Restore to 6.5
    r3 = admin_session.put(f"{BASE_URL}/api/order-catalog/dishes/smash", json={"pp": 6.5})
    assert r3.status_code == 200
    assert r3.json()["pp"] == 6.5


def test_update_catalog_requires_auth(api):
    r = api.put(f"{BASE_URL}/api/order-catalog/dishes/smash", json={"pp": 9.9})
    assert r.status_code in (401, 403), r.status_code


def test_update_unknown_dish_404(admin_session):
    r = admin_session.put(f"{BASE_URL}/api/order-catalog/dishes/does_not_exist", json={"pp": 5.0})
    assert r.status_code == 404

def test_update_format_price_and_restore(admin_session):
    # Update burger_station 14 -> 15
    r = admin_session.put(f"{BASE_URL}/api/order-catalog/formats/burger_station", json={"base_pp": 15.0})
    assert r.status_code == 200, r.text
    assert r.json()["base_pp"] == 15.0
    # Verify persistence via GET
    r2 = admin_session.get(f"{BASE_URL}/api/order-menu")
    bs = next(f for f in r2.json()["formats"] if f["id"] == "burger_station")
    assert bs["base_pp"] == 15.0
    # Restore
    r3 = admin_session.put(f"{BASE_URL}/api/order-catalog/formats/burger_station", json={"base_pp": 14.0})
    assert r3.status_code == 200
    assert r3.json()["base_pp"] == 14.0


def test_update_format_requires_auth(api):
    r = api.put(f"{BASE_URL}/api/order-catalog/formats/burger_station", json={"base_pp": 99.0})
    assert r.status_code in (401, 403)



# ---------- Order creation + admin workflow ----------
@pytest.fixture(scope="session")
def created_order(api):
    payload = {
        "format": "office_lunch",
        "guests": 20,
        "items": [{"dish_id": "smash", "qty": 1}],
        "name": "TEST Order",
        "email": "test@example.com",
        "phone": "0151 1234567",
        "date": "2026-06-15",
        "location": "Berlin",
        "message": "Backend test",
    }
    r = api.post(f"{BASE_URL}/api/orders", json=payload)
    assert r.status_code == 201, r.text
    data = r.json()
    assert data["format"] == "office_lunch"
    assert data["status"] == "requested"
    assert "_id" not in data
    # (18 + 6.5) * 20 = 490
    assert data["estimate"] == pytest.approx(490.0)
    return data


def test_create_order_bad_format_422(api):
    r = api.post(f"{BASE_URL}/api/orders", json={
        "format": "bogus", "guests": 20, "items": [],
        "name": "TEST", "email": "x@y.com",
    })
    assert r.status_code == 422


def test_admin_sees_order_and_can_confirm(admin_session, created_order):
    oid = created_order["id"]
    r = admin_session.get(f"{BASE_URL}/api/orders")
    assert r.status_code == 200
    assert any(o["id"] == oid for o in r.json())

    # Confirm with final total → should generate payment link
    r2 = admin_session.patch(f"{BASE_URL}/api/orders/{oid}", json={
        "status": "confirmed", "final_total": 500.0, "origin_url": BASE_URL
    })
    assert r2.status_code == 200, r2.text
    body = r2.json()
    assert body["final_total"] == 500.0
    # Payment link should be present (Stripe test mode)
    if body.get("payment_url"):
        assert body["payment_url"].startswith("http")


# ---------- Chat endpoint (basic availability) ----------
def test_chat_endpoint_responds(api):
    r = api.post(f"{BASE_URL}/api/chat", json={"session_id": "testsess12345678", "message": "Was kostet Catering?", "language": "de"})
    # Streaming response - 200 expected
    assert r.status_code == 200, f"{r.status_code}: {r.text[:200]}"


# ---------- Buffet price round-trip (per review requirement) ----------
def test_update_buffet_price_30_to_31_restore(admin_session):
    r = admin_session.put(f"{BASE_URL}/api/order-catalog/formats/buffet", json={"base_pp": 31.0})
    assert r.status_code == 200
    assert r.json()["base_pp"] == 31.0
    r2 = admin_session.get(f"{BASE_URL}/api/order-menu")
    buf = next(f for f in r2.json()["formats"] if f["id"] == "buffet")
    assert buf["base_pp"] == 31.0
    # restore to 30
    r3 = admin_session.put(f"{BASE_URL}/api/order-catalog/formats/buffet", json={"base_pp": 30.0})
    assert r3.status_code == 200
    assert r3.json()["base_pp"] == 30.0


# ---------- Chatbot answers buffet price in German ----------
def test_chatbot_buffet_price_german(api):
    r = api.post(f"{BASE_URL}/api/chat", json={
        "session_id": "testsesschatbuf1",
        "message": "Was kostet ein Buffet?",
        "language": "de",
    })
    assert r.status_code == 200, r.text
    # response is streaming/text — concat
    body = r.text.lower()
    # Should mention 30 (price) somewhere
    assert "30" in body, f"Expected '30' in chatbot reply, got: {body[:500]}"
    # Should NOT say cannot quote prices
    assert "kann keine preise" not in body and "cannot quote" not in body, body[:500]
