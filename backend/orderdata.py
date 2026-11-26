# Order catalog for the online configurator.
# PLACEHOLDER guide prices (Richtpreise) — used to SEED the database catalog.
# After seeding, the client edits prices in the admin dashboard ("Speisekarte"
# tab); the DB is the single source of truth. All dishes are plant-based (vegan).

ORDER_FORMATS = [
    {
        "id": "burger_station",
        "name": "Burger-Station",
        "desc": "Smashed Plant-Burger, live von der Station gegrillt. Sommerfest, Festival, Teamevent — ab 50 Gästen.",
        "base_pp": 14.0,
    },
    {
        "id": "buffet",
        "name": "Buffet",
        "desc": "Großes pflanzliches Buffet — von Mezze bis Eintopf. Jubiläum, Sommerfest, Konferenz — ab 20 Gästen.",
        "base_pp": 30.0,
    },
    {
        "id": "fingerfood",
        "name": "Fingerfood",
        "desc": "Häppchen & Flying Service für Empfänge und Partys. Empfang, Vernissage, Netzwerkabend — ab 20 Gästen.",
        "base_pp": 20.0,
    },
    {
        "id": "office_lunch",
        "name": "Office-Lunch",
        "desc": "Bowls, Lunch & Frühstück fürs Team. Meeting, Workshop, Teamtag.",
        "base_pp": 18.0,
    },
    {
        "id": "menu",
        "name": "Menü",
        "desc": "Gesetztes Menü, 3 bis 7 Gänge — PLNT & SIP-Niveau. Ab 12 Gästen.",
        "base_pp": 89.0,
    },
]

ORDER_DISHES = [
    {
        "id": "smash",
        "name": "Plant Smash Burger",
        "desc": "Planty Patty · Brioche · Cheddar-Alternative · Pickles · Haus-Sauce",
        "pp": 6.5,
        "allergens": ["Gluten", "Senf", "Sesam"],
        "tags": ["Vegan"],
        "img": "photo-1568901346375-23c9450c58cd",
    },
    {
        "id": "tacos",
        "name": "Jackfruit-Tacos",
        "desc": "Birria-Style Jackfruit · Avocado · Koriander · Limette",
        "pp": 5.5,
        "allergens": ["Sellerie"],
        "tags": ["Vegan", "Glutenfrei"],
        "img": "photo-1551504734-5ee1c4a1479b",
    },
    {
        "id": "fries",
        "name": "Loaded Fries",
        "desc": "Handgeschnitten · Chili-Dip · Röstzwiebeln · Kräuter",
        "pp": 4.5,
        "allergens": ["Sellerie", "Senf"],
        "tags": ["Vegan"],
        "img": "photo-1541592106381-b31e9677c0e5",
    },
    {
        "id": "bowl",
        "name": "Berlin Green Bowl",
        "desc": "Saisonales Gemüse · Kräuter-Dressing · Geröstete Kerne",
        "pp": 7.0,
        "allergens": ["Sesam"],
        "tags": ["Vegan", "Glutenfrei"],
        "img": "photo-1512621776951-a57141f2eefd",
    },
    {
        "id": "pizza",
        "name": "Ofen-Slice Vegan",
        "desc": "Veganer Käse · San-Marzano-Tomaten · Basilikum",
        "pp": 4.5,
        "allergens": ["Gluten"],
        "tags": ["Vegan"],
        "img": "photo-1565299624946-b28f40a0ae38",
    },
    {
        "id": "dessert",
        "name": "Schoko-Tonka Vegan",
        "desc": "Dunkle Schokolade · Tonkabohne · Meersalz",
        "pp": 4.0,
        "allergens": ["Soja"],
        "tags": ["Vegan"],
        "img": "photo-1551024506-0bccd828d307",
    },
    {
        "id": "mezze",
        "name": "Mezze-Tafel",
        "desc": "Hummus · Falafel · Fladenbrot · Antipasti",
        "pp": 8.0,
        "allergens": ["Gluten", "Sesam"],
        "tags": ["Vegan"],
        "img": "photo-1504754524776-8f4f37790ca0",
    },
    {
        "id": "eintopf",
        "name": "Eintopf des Tages",
        "desc": "Saisonal · Deftig · Aus dem großen Topf",
        "pp": 5.0,
        "allergens": ["Sellerie"],
        "tags": ["Vegan"],
        "img": "photo-1547592180-85f173990554",
    },
]


def find_format(format_id, formats=None):
    return next((f for f in (formats or ORDER_FORMATS) if f["id"] == format_id), None)


def find_dish(dish_id, dishes=None):
    return next((d for d in (dishes or ORDER_DISHES) if d["id"] == dish_id), None)


async def get_catalog(db):
    """DB-backed catalog; seeded once from the placeholder defaults above.
    The client edits prices in the admin dashboard — the DB is the source of truth."""
    doc = await db.order_catalog.find_one({"key": "catalog"}, {"_id": 0})
    if doc:
        return doc
    doc = {"key": "catalog", "formats": ORDER_FORMATS, "dishes": ORDER_DISHES}
    await db.order_catalog.insert_one(doc)
    return {"key": "catalog", "formats": ORDER_FORMATS, "dishes": ORDER_DISHES}


def compute_estimate(format_id: str, guests: int, items: list, formats=None, dishes=None) -> float:
    fmt = find_format(format_id, formats)
    if not fmt:
        return 0.0
    per_person = fmt["base_pp"]
    for item in items:
        dish = find_dish(item.get("dish_id", ""), dishes)
        if dish:
            qty = max(1, min(int(item.get("qty", 1)), 10))
            per_person += dish["pp"] * qty
    return round(per_person * max(1, guests), 2)
