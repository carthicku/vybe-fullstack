"""
Seed the database with:
  - the 35 VYBE products (from products_seed.json, exported from the frontend)
  - one admin user (from .env ADMIN_EMAIL / ADMIN_PASSWORD)

Run once after the tables are created:
    python seed.py
Safe to re-run — it skips rows that already exist.
"""
import json

from app.core.database import SessionLocal, engine, Base
from app.core.security import hash_password
from app.models.models import Product, User

Base.metadata.create_all(bind=engine)

db = SessionLocal()

# ---- Seed products ----
with open("products_seed.json") as f:
    products = json.load(f)

created = 0
for p in products:
    existing = db.query(Product).filter(Product.id == p["id"]).first()
    if existing:
        continue
    db.add(Product(
        id=p["id"],
        name=p["name"],
        category=p["category"],
        price=p["price"],
        original_price=p["originalPrice"],
        discount=p["discount"],
        rating=p["rating"],
        reviews=p["reviews"],
        description=p["description"],
        colors=",".join(p.get("colors", [])),
        specifications=json.dumps(p.get("specifications", {})),
        stock=p["stock"],
        featured=p.get("featured", False),
        is_new=p.get("isNew", False),
        trending=p.get("trending", False),
        theme=p.get("theme", "violet"),
    ))
    created += 1

db.commit()
print(f"Seeded {created} new products ({len(products) - created} already existed).")

# ---- Seed admin user ----
from app.core.config import settings

admin = db.query(User).filter(User.email == settings.admin_email.lower()).first()
if not admin:
    admin = User(
        name="VYBE Admin",
        email=settings.admin_email.lower(),
        phone="9999999999",
        password_hash=hash_password(settings.admin_password),
        is_admin=True,
    )
    db.add(admin)
    db.commit()
    print(f"Created admin user: {settings.admin_email}")
else:
    if not admin.is_admin:
        admin.is_admin = True
        db.commit()
    print(f"Admin user already exists: {settings.admin_email}")

db.close()
