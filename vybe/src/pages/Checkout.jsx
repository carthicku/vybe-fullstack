import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useAddresses } from "../context/AddressContext";
import { useOrders } from "../context/OrdersContext";
import { api } from "../api/client";
import ProductArt from "../components/ProductArt";
import Field from "../components/FormField";
import { CheckIcon, ArrowLeft } from "../components/Icons";

const STEPS = ["Information", "Review & Place Order"];

export default function Checkout() {
  const { items, subtotal, discount, deliveryFee, total, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { addresses } = useAddresses();
  const { refresh: refreshOrders } = useOrders();

  const [step, setStep] = useState(0);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [info, setInfo] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    street: addresses[0]?.street || "",
    city: addresses[0]?.city || "",
    state: addresses[0]?.state || "",
    pin: addresses[0]?.pin || "",
  });
  const [errors, setErrors] = useState({});

  const update = (key) => (e) => setInfo((f) => ({ ...f, [key]: e.target.value }));

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  }

  if (items.length === 0 && !placedOrder) {
    return <Navigate to="/cart" replace />;
  }

  const validateInfo = () => {
    const errs = {};
    if (!info.name.trim()) errs.name = "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(info.email)) errs.email = "Enter a valid email";
    if (!/^\d{10}$/.test(info.phone.replace(/\D/g, ""))) errs.phone = "Enter a valid 10-digit phone number";
    if (!info.street.trim()) errs.street = "Street address is required";
    if (!info.city.trim()) errs.city = "City is required";
    if (!info.state.trim()) errs.state = "State is required";
    if (!/^\d{6}$/.test(info.pin.trim())) errs.pin = "Enter a valid 6-digit PIN code";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleInfoSubmit = (e) => {
    e.preventDefault();
    if (!validateInfo()) return;
    setStep(1);
  };

  const handlePlaceOrder = async (paymentMode = "cod") => {
    setPlacing(true);
    setPlaceError("");
    try {
      const order = await api.createOrder({
        items: items.map((it) => ({ productId: it.product.id, qty: it.qty, color: it.color })),
        customerName: info.name,
        customerEmail: info.email,
        customerPhone: info.phone,
        street: info.street,
        city: info.city,
        state: info.state,
        pin: info.pin,
        paymentMethod: paymentMode === "razorpay" ? "Razorpay" : "COD",
        paymentStatus: paymentMode === "razorpay" ? "Paid" : "Pending",
      });
      setPlacedOrder(order);
      clearCart();
      refreshOrders();
      setStep(2);
    } catch (err) {
      setPlaceError(err.message || "Could not place your order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  const handleRazorpayPayment = async () => {
    if (!window.Razorpay) {
      setPlaceError("Razorpay checkout is unavailable right now. Please try again.");
      return;
    }

    setPlacing(true);
    setPlaceError("");

    try {
      const razorpayOrder = await api.createPaymentOrder(Math.round(total * 100));

      const rzp = new window.Razorpay({
        key: razorpayOrder.key_id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "VYBE",
        description: "Order payment",
        order_id: razorpayOrder.order_id,
        prefill: {
          name: info.name,
          email: info.email,
          contact: info.phone,
        },
        theme: { color: "#5b4af6" },
        handler: async function (response) {
          try {
            await api.verifyPayment({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            await handlePlaceOrder("razorpay");
          } catch (err) {
            setPlaceError(err.message || "Payment verification failed. Please try again.");
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: function () {
            setPlaceError("Payment was cancelled. Please try again.");
            setPlacing(false);
          },
        },
      });

      rzp.on("payment.failed", function (failure) {
        setPlaceError(failure?.error?.description || "Payment failed. Please try again.");
        setPlacing(false);
      });

      rzp.open();
    } catch (err) {
      setPlaceError(err.message || "Could not initiate Razorpay payment. Please try again.");
      setPlacing(false);
    }
  };

  return (
    <div className="container-vybe py-10 md:py-14">
      {step < 2 && (
        <Link to="/cart" className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-vybe-ink mb-6">
          <ArrowLeft width={16} height={16} /> Back to Cart
        </Link>
      )}

      <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase">Checkout</p>
      <h1 className="text-3xl md:text-4xl font-display font-bold text-vybe-ink tracking-tight">
        {step === 2 ? "ORDER PLACED" : "CHECKOUT"}
      </h1>

      {/* Stepper */}
      {step < 2 && (
        <div className="flex items-center gap-3 mt-6 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <div className={`flex items-center gap-2 ${i <= step ? "text-vybe-ink" : "text-stone-300"}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 ${i <= step ? "border-vybe-accent bg-vybe-accent text-white" : "border-vybe-line"}`}>
                  {i + 1}
                </span>
                <span className="text-sm font-medium">{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className="w-10 h-px bg-vybe-line" />}
            </div>
          ))}
        </div>
      )}

      {step === 0 && (
        <div className="grid lg:grid-cols-[1fr_360px] gap-10">
          <form onSubmit={handleInfoSubmit} className="flex flex-col gap-8 max-w-xl">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-vybe-ink mb-4">Customer Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full Name" value={info.name} onChange={update("name")} error={errors.name} placeholder="Your name" />
                <Field label="Email" type="email" value={info.email} onChange={update("email")} error={errors.email} placeholder="you@example.com" />
                <div className="sm:col-span-2">
                  <Field label="Phone" type="tel" value={info.phone} onChange={update("phone")} error={errors.phone} placeholder="98765 43210" />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-vybe-ink mb-4">Delivery Address</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Field label="House / Street" value={info.street} onChange={update("street")} error={errors.street} placeholder="Flat, building, street" />
                </div>
                <Field label="City" value={info.city} onChange={update("city")} error={errors.city} placeholder="City" />
                <Field label="State" value={info.state} onChange={update("state")} error={errors.state} placeholder="State" />
                <Field label="PIN Code" value={info.pin} onChange={update("pin")} error={errors.pin} placeholder="560001" />
              </div>
            </div>

            <button type="submit" className="py-4 rounded-full bg-vybe-ink text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent transition-all duration-300 ease-smooth">
              Review Order
            </button>
          </form>

          <OrderSummary items={items} subtotal={subtotal} discount={discount} deliveryFee={deliveryFee} total={total} />
        </div>
      )}

      {step === 1 && (
        <div className="grid lg:grid-cols-[1fr_360px] gap-10">
          <div className="max-w-xl">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-vybe-ink mb-4">Deliver To</h2>
            <div className="border border-vybe-line rounded-2xl p-5 text-sm mb-8">
              <p className="font-semibold text-vybe-ink">{info.name}</p>
              <p className="text-stone-500 mt-1">{info.email} · {info.phone}</p>
              <p className="text-stone-500 mt-2">{info.street}, {info.city}, {info.state} {info.pin}</p>
              <button onClick={() => setStep(0)} className="text-xs font-semibold text-vybe-accent hover:underline mt-3">
                Edit
              </button>
            </div>

            <h2 className="text-sm font-semibold uppercase tracking-wide text-vybe-ink mb-4">Payment Method</h2>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`w-full border rounded-2xl p-5 flex items-center justify-between text-left transition ${
                  paymentMethod === "cod"
                    ? "border-vybe-accent bg-vybe-accent-light"
                    : "border-vybe-line bg-white hover:border-vybe-accent/60"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-vybe-ink">Cash on Delivery</p>
                  <p className="text-xs text-stone-500 mt-0.5">Pay in cash when your order arrives.</p>
                </div>
                {paymentMethod === "cod" && (
                  <span className="text-xs font-semibold text-vybe-accent bg-white px-3 py-1.5 rounded-full">Selected</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("razorpay")}
                className={`w-full border rounded-2xl p-5 flex items-center justify-between text-left transition ${
                  paymentMethod === "razorpay"
                    ? "border-vybe-accent bg-vybe-accent-light"
                    : "border-vybe-line bg-white hover:border-vybe-accent/60"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-vybe-ink">Razorpay / Online Payment</p>
                  <p className="text-xs text-stone-500 mt-0.5">Pay securely using your card, UPI, or wallet.</p>
                </div>
                {paymentMethod === "razorpay" && (
                  <span className="text-xs font-semibold text-vybe-accent bg-white px-3 py-1.5 rounded-full">Selected</span>
                )}
              </button>
            </div>

            {placeError && <p className="text-sm text-red-600 mt-6">{placeError}</p>}

            <button
              onClick={paymentMethod === "cod" ? handlePlaceOrder : handleRazorpayPayment}
              disabled={placing}
              className="w-full mt-8 py-4 rounded-full bg-vybe-accent text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent-dark transition-all duration-300 ease-smooth disabled:opacity-60"
            >
              {placing
                ? paymentMethod === "cod"
                  ? "Placing Order…"
                  : "Processing Payment…"
                : paymentMethod === "cod"
                  ? `Place Order · ₹${total.toLocaleString("en-IN")}`
                  : `Pay with Razorpay · ₹${total.toLocaleString("en-IN")}`}
            </button>
          </div>

          <OrderSummary items={items} subtotal={subtotal} discount={discount} deliveryFee={deliveryFee} total={total} />
        </div>
      )}

      {step === 2 && placedOrder && (
        <div className="max-w-lg mx-auto text-center py-10">
          <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-6">
            <CheckIcon width={32} height={32} className="text-emerald-600" />
          </div>
          <p className="text-lg font-semibold text-vybe-ink mb-1">Thank you, {info.name.split(" ")[0]}!</p>
          <p className="text-sm text-stone-500 mb-2">
            Your order <span className="font-semibold text-vybe-ink">#{placedOrder.orderNumber}</span> has been placed successfully.
          </p>
          <p className="text-sm text-stone-500 mb-6">
            {placedOrder.paymentStatus === "Paid"
              ? `Payment of ₹${placedOrder.total.toLocaleString("en-IN")} has been received via ${placedOrder.paymentMethod}.`
              : `Pay ₹${placedOrder.total.toLocaleString("en-IN")} in cash when it's delivered to ${placedOrder.addressCity}.`}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/account/orders" className="px-6 py-3.5 rounded-full bg-vybe-ink text-white text-sm font-semibold hover:bg-vybe-accent transition-colors">
              View Order
            </Link>
            <Link to="/shop" className="px-6 py-3.5 rounded-full border border-vybe-ink text-vybe-ink text-sm font-semibold hover:border-vybe-accent hover:text-vybe-accent transition-colors">
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderSummary({ items, subtotal, discount, deliveryFee, total }) {
  return (
    <div className="bg-white border border-vybe-line rounded-2xl p-6 h-fit">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-vybe-ink mb-5">Order Summary</h2>
      <div className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
        {items.map((it) => (
          <div key={it.key} className="flex items-center gap-3 text-sm">
            <ProductArt product={it.product} color={it.color} className="size-12 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium">{it.product.name} × {it.qty}</p>
              <p className="text-xs text-stone-500">{it.color}</p>
            </div>
            <span className="font-medium text-vybe-ink shrink-0">₹{(it.product.price * it.qty).toLocaleString("en-IN")}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 text-sm mt-5 pt-5 border-t border-vybe-line">
        <div className="flex justify-between">
          <span className="text-stone-500">Subtotal</span>
          <span className="font-medium text-vybe-ink">₹{subtotal.toLocaleString("en-IN")}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between">
            <span className="text-stone-500">Discount</span>
            <span className="font-medium text-emerald-600">−₹{discount.toLocaleString("en-IN")}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-stone-500">Delivery</span>
          <span className="font-medium text-vybe-ink">{deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}</span>
        </div>
      </div>
      <div className="flex justify-between items-center mt-5 pt-5 border-t border-vybe-line">
        <span className="text-sm font-semibold text-vybe-ink">Total</span>
        <span className="text-xl font-bold text-vybe-ink">₹{total.toLocaleString("en-IN")}</span>
      </div>
    </div>
  );
}
