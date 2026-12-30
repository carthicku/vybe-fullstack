import random
import string

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import User, Order, OrderItem, Product
from app.schemas.schemas import OrderCreate, OrderOut, OrderItemOut

router = APIRouter(prefix="/orders", tags=["orders"])

FREE_DELIVERY_THRESHOLD = 999
DELIVERY_FEE = 49


def _order_number() -> str:
    return "VY" + "".join(random.choices(string.digits, k=4))


def _to_out(order: Order) -> OrderOut:
    return OrderOut(
        id=order.id,
        orderNumber=order.order_number,
        userId=order.user_id,
        customerName=order.customer_name,
        customerEmail=order.customer_email,
        customerPhone=order.customer_phone,
        addressStreet=order.address_street,
        addressCity=order.address_city,
        addressState=order.address_state,
        addressPin=order.address_pin,
        paymentMethod=order.payment_method,
        paymentStatus=order.payment_status,
        status=order.status,
        subtotal=order.subtotal,
        discount=order.discount,
        deliveryFee=order.delivery_fee,
        total=order.total,
        createdAt=order.created_at,
        items=[
            OrderItemOut(productId=it.product_id, name=it.product_name, color=it.color, qty=it.qty, price=it.price)
            for it in order.items
        ],
    )


@router.post("", response_model=OrderOut, status_code=201)
def create_order(payload: OrderCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not payload.items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    subtotal = 0
    discount_total = 0
    line_items = []

    for item in payload.items:
        product = db.query(Product).filter(Product.id == item.productId).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.productId} not found")
        if item.qty < 1 or item.qty > 10:
            raise HTTPException(status_code=400, detail="Invalid quantity")
        if product.stock < item.qty:
            raise HTTPException(status_code=400, detail=f"{product.name} is out of stock")

        line_total = product.price * item.qty
        line_original = product.original_price * item.qty
        subtotal += line_total
        discount_total += max(0, line_original - line_total)

        line_items.append(OrderItem(
            product_id=product.id,
            product_name=product.name,
            color=item.color,
            qty=item.qty,
            price=product.price,
        ))
        # Decrement stock (simple, non-transactional-safe demo logic)
        product.stock -= item.qty

    delivery_fee = 0 if subtotal >= FREE_DELIVERY_THRESHOLD else DELIVERY_FEE
    total = subtotal + delivery_fee

    payment_method = payload.paymentMethod or "COD"
    payment_status = payload.paymentStatus or "Pending"

    order = Order(
        order_number=_order_number(),
        user_id=current_user.id,
        customer_name=payload.customerName.strip(),
        customer_email=str(payload.customerEmail).lower(),
        customer_phone=payload.customerPhone.strip(),
        address_street=payload.street.strip(),
        address_city=payload.city.strip(),
        address_state=payload.state.strip(),
        address_pin=payload.pin.strip(),
        payment_method=payment_method,
        payment_status=payment_status,
        status="Pending",
        subtotal=subtotal,
        discount=discount_total,
        delivery_fee=delivery_fee,
        total=total,
        items=line_items,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return _to_out(order)


@router.get("/my", response_model=list[OrderOut])
def my_orders(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return [_to_out(o) for o in orders]


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
    return _to_out(order)
