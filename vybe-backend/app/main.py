from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, engine
from app.routes import auth, products, orders, addresses, admin,payments

# Create tables if they don't exist yet (seed.py also does this; safe to repeat)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="VYBE API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(addresses.router)
app.include_router(admin.router)
app.include_router(payments.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "VYBE API"}


@app.get("/health")
def health():
    return {"status": "healthy"}
