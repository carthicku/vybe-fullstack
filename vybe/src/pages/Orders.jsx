import { Link } from "react-router-dom";
import { useState } from "react";
import { useOrders } from "../context/OrdersContext";
import { ArrowLeft, ChevronDown } from "../components/Icons";

const STATUS_STYLES = {
  Pending: "bg-stone-100 text-stone-600",
  Confirmed: "bg-sky-50 text-sky-600",
  Packed: "bg-amber-50 text-amber-600",
  Shipped: "bg-vybe-accent-light text-vybe-accent",
  Delivered: "bg-emerald-50 text-emerald-600",
  Cancelled: "bg-red-50 text-red-500",
};

const TRACKING_STEPS = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"];

export default function Orders() {
  const { orders, loading } = useOrders();
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="container-vybe py-10 md:py-14">
      <Link to="/account" className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-vybe-ink mb-6">
        <ArrowLeft width={16} height={16} /> Back to Account
      </Link>

      <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase">Order History</p>
      <h1 className="text-3xl md:text-4xl font-display font-bold text-vybe-ink tracking-tight">MY ORDERS</h1>

      {loading ? (
        <div className="py-20 text-center text-sm text-stone-400">Loading your orders…</div>
      ) : orders.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg font-semibold text-vybe-ink mb-2">No orders yet</p>
          <Link to="/shop" className="text-sm font-semibold text-vybe-accent hover:underline">Start Shopping</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4 mt-8">
          {orders.map((order) => {
            const isOpen = expanded === order.id;
            const currentStep = Math.max(0, TRACKING_STEPS.indexOf(order.status));
            return (
              <div key={order.id} className="bg-white border border-vybe-line rounded-2xl overflow-hidden">
                <button
                  onClick={() => setExpanded(isOpen ? null : order.id)}
                  className="w-full flex items-center justify-between p-5 md:p-6 text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-vybe-ink">ORDER #{order.orderNumber}</p>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")} · {order.items.length} item{order.items.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${STATUS_STYLES[order.status] || "bg-stone-100 text-stone-600"}`}>
                      {order.status}
                    </span>
                    <span className="hidden sm:inline text-sm font-semibold text-vybe-ink">₹{order.total.toLocaleString("en-IN")}</span>
                    <ChevronDown className={`text-stone-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 md:px-6 pb-6 border-t border-vybe-line pt-5 animate-fadeIn">
                    <div className="flex flex-col gap-3 mb-5">
                      {order.items.map((it, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span className="text-stone-600">
                            {it.name}{it.color ? ` (${it.color})` : ""} × {it.qty}
                          </span>
                          <span className="font-medium text-vybe-ink">₹{(it.price * it.qty).toLocaleString("en-IN")}</span>
                        </div>
                      ))}
                    </div>

                    <div className="text-sm mb-5 pb-5 border-b border-vybe-line">
                      <p className="text-stone-500 mb-1">Customer</p>
                      <p className="text-vybe-ink font-medium">{order.customerName}</p>
                      <p className="text-stone-500">{order.customerEmail} · {order.customerPhone}</p>
                    </div>

                    <div className="text-sm mb-5 pb-5 border-b border-vybe-line">
                      <p className="text-stone-500 mb-1">Delivery Address</p>
                      <p className="text-vybe-ink">
                        {order.addressStreet}, {order.addressCity}, {order.addressState} {order.addressPin}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-sm mb-5 pb-5 border-b border-vybe-line">
                      <span className="text-stone-500">Payment</span>
                      <span className={`font-medium ${order.paymentStatus === "Paid" ? "text-emerald-600" : "text-amber-600"}`}>
                        {order.paymentMethod} · {order.paymentStatus === "Paid" ? "Paid" : "Pay on Delivery"}
                      </span>
                    </div>

                    {/* Tracking */}
                    {order.status !== "Cancelled" && (
                      <div className="flex items-center justify-between relative">
                        {TRACKING_STEPS.map((step, i) => (
                          <div key={step} className="flex-1 flex flex-col items-center relative z-10">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                                i <= currentStep
                                  ? "bg-vybe-accent border-vybe-accent text-white"
                                  : "bg-white border-vybe-line text-stone-300"
                              }`}
                            >
                              {i + 1}
                            </div>
                            <span className={`text-[10px] mt-1.5 text-center ${i <= currentStep ? "text-vybe-ink font-medium" : "text-stone-300"}`}>
                              {step}
                            </span>
                          </div>
                        ))}
                        <div className="absolute top-3 left-[10%] right-[10%] h-0.5 bg-vybe-line -z-0" />
                        <div
                          className="absolute top-3 left-[10%] h-0.5 bg-vybe-accent -z-0 transition-all"
                          style={{ width: `${(currentStep / (TRACKING_STEPS.length - 1)) * 80}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
