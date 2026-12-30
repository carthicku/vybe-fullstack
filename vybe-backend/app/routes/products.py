import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import Product
from app.schemas.schemas import ProductOut

router = APIRouter(prefix="/products", tags=["products"])


def _to_out(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        name=p.name,
        category=p.category,
        price=p.price,
        originalPrice=p.original_price,
        discount=p.discount,
        rating=p.rating,
        reviews=p.reviews,
        description=p.description,
        colors=[c for c in p.colors.split(",") if c],
        specifications=json.loads(p.specifications or "{}"),
        stock=p.stock,
        featured=p.featured,
        isNew=p.is_new,
        trending=p.trending,
        theme=p.theme,
    )


@router.get("", response_model=list[ProductOut])
def list_products(category: str | None = None, db: Session = Depends(get_db)):
    q = db.query(Product)
    if category:
        q = q.filter(Product.category == category)
    return [_to_out(p) for p in q.all()]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: str, db: Session = Depends(get_db)):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return _to_out(p)
