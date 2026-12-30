import uuid
from datetime import datetime

from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text
)
from sqlalchemy.orm import relationship

from app.core.database import Base


def gen_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    phone = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    is_admin = Column(Boolean, default=False, nullable=False)
    reset_code = Column(String, nullable=True)
    reset_code_expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    addresses = relationship("Address", back_populates="user", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="user", cascade="all, delete-orphan")


class Address(Base):
    __tablename__ = "addresses"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    label = Column(String, default="Home")
    street = Column(String, nullable=False)
    city = Column(String, nullable=False)
    state = Column(String, nullable=False)
    pin = Column(String, nullable=False)
    is_default = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="addresses")


class Product(Base):
    __tablename__ = "products"

    id = Column(String, primary_key=True)  # matches frontend ids e.g. "ear-001"
    name = Column(String, nullable=False)
    category = Column(String, nullable=False, index=True)
    price = Column(Integer, nullable=False)
    original_price = Column(Integer, nullable=False)
    discount = Column(Integer, default=0)
    rating = Column(Float, default=0)
    reviews = Column(Integer, default=0)
    description = Column(Text, default="")
    colors = Column(Text, default="")  # comma-separated
    specifications = Column(Text, default="{}")  # JSON string
    stock = Column(Integer, default=0)
    featured = Column(Boolean, default=False)
    is_new = Column(Boolean, default=False)
    trending = Column(Boolean, default=False)
    theme = Column(String, default="violet")


class Order(Base):
    __tablename__ = "orders"

    id = Column(String, primary_key=True, default=gen_uuid)
    order_number = Column(String, unique=True, nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)

    # Snapshot of customer info at time of order (kept even if profile changes later)
    customer_name = Column(String, nullable=False)
    customer_email = Column(String, nullable=False)
    customer_phone = Column(String, nullable=False)

    # Snapshot of delivery address at time of order
    address_street = Column(String, nullable=False)
    address_city = Column(String, nullable=False)
    address_state = Column(String, nullable=False)
    address_pin = Column(String, nullable=False)

    payment_method = Column(String, default="COD")  # COD only for now
    payment_status = Column(String, default="Pending")  # Pending -> Paid (on delivery) / N/A for COD until collected
    status = Column(String, default="Pending")  # Pending, Confirmed, Packed, Shipped, Delivered, Cancelled

    subtotal = Column(Integer, nullable=False)
    discount = Column(Integer, default=0)
    delivery_fee = Column(Integer, default=0)
    total = Column(Integer, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(String, primary_key=True, default=gen_uuid)
    order_id = Column(String, ForeignKey("orders.id"), nullable=False)
    product_id = Column(String, nullable=False)
    product_name = Column(String, nullable=False)
    color = Column(String, nullable=True)
    qty = Column(Integer, nullable=False)
    price = Column(Integer, nullable=False)  # price per unit at time of order

    order = relationship("Order", back_populates="items")
