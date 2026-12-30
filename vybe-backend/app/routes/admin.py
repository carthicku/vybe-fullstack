import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import require_admin
from app.models.models import User, Order, Address, Product
from app.routes.orders import _to_out as order_to_out
from app.routes.products import _to_out as product_to_out
from app.schemas.schemas import (
    AddressOut,
    InventoryItemOut,
    OrderOut,
    ProductCreate,
    ProductOut,
    ProductStockUpdate,
    ProductUpdate,
)

router = APIRouter(prefix="/admin", tags=["admin"])

VALID_STATUSES = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"]


def _generate_product_id(name: str) -> str:
    slug = "".join(ch.lower() if ch.isalnum() else "-" for ch in name).strip("-")
    slug = slug or "product"
    return f"{slug}-{__import__('uuid').uuid4().hex[:8]}"


@router.get("/users")
def list_all_users(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    """Every signed-up customer, with their saved addresses and order count."""
    users = db.query(User).filter(User.is_admin == False).order_by(User.created_at.desc()).all()  # noqa: E712
    result = []
    for u in users:
        result.append({
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "phone": u.phone,
            "createdAt": u.created_at,
            "addresses": [AddressOut.model_validate(a) for a in u.addresses],
            "orderCount": len(u.orders),
        })
    return result


@router.get("/products", response_model=list[ProductOut])
def list_all_products(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    products = db.query(Product).order_by(Product.category, Product.name).all()
    return [product_to_out(p) for p in products]


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(payload: ProductCreate, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    if not payload.name or not payload.category:
        raise HTTPException(status_code=400, detail="name and category are required")
    if payload.price is None or payload.original_price is None:
        raise HTTPException(status_code=400, detail="price and original_price are required")
    product_id = payload.id or _generate_product_id(payload.name)
    if db.query(Product).filter(Product.id == product_id).first():
        raise HTTPException(status_code=400, detail="A product with this id already exists")

    product = Product(
        id=product_id,
        name=payload.name.strip(),
        category=payload.category.strip(),
        price=payload.price,
        original_price=payload.original_price,
        discount=payload.discount,
        rating=payload.rating,
        reviews=payload.reviews,
        description=payload.description or "",
        colors=",".join(payload.colors or []),
        specifications=json.dumps(payload.specifications or {}),
        stock=payload.stock,
        featured=payload.featured,
        is_new=payload.is_new,
        trending=payload.trending,
        theme=payload.theme,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product_to_out(product)


@router.patch("/products/{product_id}", response_model=ProductOut)
def update_product(product_id: str, payload: ProductUpdate, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    update_data = payload.model_dump(exclude_unset=True, exclude_none=True)
    if not update_data:
        return product_to_out(product)

    for key, value in update_data.items():
        if key == "colors":
            setattr(product, "colors", ",".join(value or []))
        elif key == "specifications":
            setattr(product, "specifications", json.dumps(value or {}))
        elif key == "name":
            setattr(product, "name", str(value).strip())
        elif key == "category":
            setattr(product, "category", str(value).strip())
        elif key == "description":
            setattr(product, "description", str(value or ""))
        else:
            setattr(product, key, value)

    db.commit()
    db.refresh(product)
    return product_to_out(product)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: str, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/inventory", response_model=list[InventoryItemOut])
def inventory(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    products = db.query(Product).order_by(Product.category, Product.name).all()
    result: list[dict[str, Any]] = []
    for p in products:
        result.append({
            "id": p.id,
            "name": p.name,
            "category": p.category,
            "stock": p.stock,
            "lowStock": p.stock <= 5,
        })
    return result


@router.patch("/products/{product_id}/stock", response_model=ProductOut)
def update_product_stock(product_id: str, payload: ProductStockUpdate, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product.stock = payload.stock
    db.commit()
    db.refresh(product)
    return product_to_out(product)


@router.get("/orders", response_model=list[OrderOut])
def list_all_orders(status: str | None = None, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    """Every order ever placed, newest first, with full customer + delivery + item details."""
    q = db.query(Order).options(joinedload(Order.items))
    if status:
        q = q.filter(Order.status == status)
    orders = q.order_by(Order.created_at.desc()).all()
    return [order_to_out(o) for o in orders]


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
def update_order_status(order_id: str, status: str, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    if status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Status must be one of {VALID_STATUSES}")

    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    transition_order = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"]
    current = order.status
    if status == "Cancelled":
        if current == "Delivered":
            raise HTTPException(status_code=400, detail="Completed orders cannot be cancelled")
    elif current in transition_order:
        if status not in transition_order:
            raise HTTPException(status_code=400, detail="Invalid status transition")
        if transition_order.index(status) != transition_order.index(current) + 1:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid status transition from {current} to {status}. Allowed flow: Pending -> Confirmed -> Packed -> Shipped -> Delivered",
            )
    elif current != "Cancelled":
        raise HTTPException(status_code=400, detail=f"Cannot transition from unknown status: {current}")

    order.status = status
    if status == "Delivered":
        order.payment_status = "Paid"
    db.commit()
    db.refresh(order)
    return order_to_out(order)
