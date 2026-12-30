from datetime import datetime
from pydantic import BaseModel, EmailStr, field_validator


# ---------- Auth ----------

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v

    @field_validator("phone")
    @classmethod
    def phone_valid(cls, v):
        digits = "".join(ch for ch in v if ch.isdigit())
        if len(digits) != 10:
            raise ValueError("Enter a valid 10-digit phone number")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class VerifyResetCodeRequest(BaseModel):
    email: EmailStr
    code: str


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    code: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def password_min_length(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class PasswordResetResponse(BaseModel):
    message: str
    verification_code: str | None = None


# ---------- Address ----------

class AddressCreate(BaseModel):
    label: str = "Home"
    street: str
    city: str
    state: str
    pin: str

    @field_validator("pin")
    @classmethod
    def pin_valid(cls, v):
        if not (v.isdigit() and len(v) == 6):
            raise ValueError("Enter a valid 6-digit PIN code")
        return v


class AddressOut(AddressCreate):
    id: str
    is_default: bool

    class Config:
        from_attributes = True


# ---------- Products ----------

class ProductCreate(BaseModel):
    id: str | None = None
    name: str
    category: str
    price: int
    original_price: int
    discount: int = 0
    rating: float = 0
    reviews: int = 0
    description: str = ""
    colors: list[str] = []
    specifications: dict = {}
    stock: int = 0
    featured: bool = False
    is_new: bool = False
    trending: bool = False
    theme: str = "violet"

    @field_validator("price", "original_price", "discount", "reviews", "stock")
    @classmethod
    def non_negative_int(cls, v, info):
        if v < 0:
            raise ValueError(f"{info.field_name} must be >= 0")
        return v

    @field_validator("price", "original_price")
    @classmethod
    def price_required(cls, v, info):
        if v is None:
            raise ValueError(f"{info.field_name} is required")
        return v


class ProductUpdate(BaseModel):
    name: str | None = None
    category: str | None = None
    price: int | None = None
    original_price: int | None = None
    discount: int | None = None
    rating: float | None = None
    reviews: int | None = None
    description: str | None = None
    colors: list[str] | None = None
    specifications: dict | None = None
    stock: int | None = None
    featured: bool | None = None
    is_new: bool | None = None
    trending: bool | None = None
    theme: str | None = None

    @field_validator("price", "original_price", "discount", "reviews", "stock")
    @classmethod
    def non_negative_int(cls, v, info):
        if v is not None and v < 0:
            raise ValueError(f"{info.field_name} must be >= 0")
        return v


class ProductOut(BaseModel):
    id: str
    name: str
    category: str
    price: int
    originalPrice: int
    discount: int
    rating: float
    reviews: int
    description: str
    colors: list[str]
    specifications: dict
    stock: int
    featured: bool
    isNew: bool
    trending: bool
    theme: str


class InventoryItemOut(BaseModel):
    id: str
    name: str
    category: str
    stock: int
    lowStock: bool

    class Config:
        from_attributes = True


class ProductStockUpdate(BaseModel):
    stock: int

    @field_validator("stock")
    @classmethod
    def stock_non_negative(cls, v):
        if v < 0:
            raise ValueError("stock must be >= 0")
        return v


# ---------- Orders ----------

class OrderItemIn(BaseModel):
    productId: str
    qty: int
    color: str | None = None


class OrderCreate(BaseModel):
    items: list[OrderItemIn]
    customerName: str
    customerEmail: EmailStr
    customerPhone: str
    street: str
    city: str
    state: str
    pin: str
    paymentMethod: str = "COD"
    paymentStatus: str = "Pending"

    @field_validator("pin")
    @classmethod
    def pin_valid(cls, v):
        if not (v.isdigit() and len(v) == 6):
            raise ValueError("Enter a valid 6-digit PIN code")
        return v


class OrderItemOut(BaseModel):
    productId: str
    name: str
    color: str | None
    qty: int
    price: int

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    id: str
    orderNumber: str
    userId: str
    customerName: str
    customerEmail: str
    customerPhone: str
    addressStreet: str
    addressCity: str
    addressState: str
    addressPin: str
    paymentMethod: str
    paymentStatus: str
    status: str
    subtotal: int
    discount: int
    deliveryFee: int
    total: int
    createdAt: datetime
    items: list[OrderItemOut]


class OrderStatusUpdate(BaseModel):
    status: str
