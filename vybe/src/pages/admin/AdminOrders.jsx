import { useEffect, useState } from "react";
import { adminApi } from "../../api/adminApi";
import { ChevronDown } from "../../components/Icons";

const STATUS_OPTIONS = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"];
const STATUS_STYLES = {
  Pending: "bg-stone-100 text-stone-600",
  Confirmed: "bg-sky-50 text-sky-600",
  Packed: "bg-amber-50 text-amber-600",
  Shipped: "bg-vybe-accent-light text-vybe-accent",
  Delivered: "bg-emerald-50 text-emerald-600",
  Cancelled: "bg-red-50 text-red-500",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getOrders();
      setOrders(data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    try {
      const updated = await adminApi.updateOrderStatus(orderId, status);
      setOrders((current) => current.map((order) => (order.id === orderId ? updated : order)));
    } catch (err) {
      setError(err.message || "Unable to update status");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-vybe-ink">Orders</h1>
        <p className="text-sm text-stone-500">Monitor customer orders and update fulfillment status.</p>
      </div>

      {error && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      {loading ? (
        <div className="rounded-3xl border border-vybe-line bg-white p-8 text-center text-sm text-stone-500">Loading orders…</div>
      ) : (
        <div className="space-y-4">
          {orders.length === 0 && <div className="rounded-3xl border border-vybe-line bg-white p-8 text-sm text-stone-500">No orders found.</div>}
          {orders.map((order) => {
            const isOpen = expanded === order.id;
            return (
              <div key={order.id} className="overflow-hidden rounded-3xl border border-vybe-line bg-white shadow-card">
                <button type="button" onClick={() => setExpanded(isOpen ? null : order.id)} className="flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left">
                  <div>
                    <p className="text-sm font-semibold text-vybe-ink">#{order.orderNumber}</p>
                    <p className="mt-1 text-xs text-stone-500">{order.customerName} · {new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${STATUS_STYLES[order.status] || "bg-stone-100 text-stone-600"}`}>
                      {order.status}
                    </span>
                    <span className="text-sm font-semibold text-vybe-ink">₹{Number(order.total).toLocaleString("en-IN")}</span>
                    <ChevronDown className={`text-stone-400 transition ${isOpen ? "rotate-180" : ""}`} />
                  </div>
                </button>

                {isOpen && (
                  <div className="grid gap-6 border-t border-vybe-line p-5 md:grid-cols-2">
                    <div className="space-y-5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400">Customer</p>
                        <p className="mt-2 text-sm font-semibold text-vybe-ink">{order.customerName}</p>
                        <p className="text-sm text-stone-500">{order.customerEmail}</p>
                        <p className="text-sm text-stone-500">{order.customerPhone}</p>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400">Delivery</p>
                        <p className="mt-2 text-sm text-vybe-ink">
                          {order.addressStreet}, {order.addressCity}, {order.addressState} {order.addressPin}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400">Payment</p>
                        <p className="mt-2 text-sm text-vybe-ink">{order.paymentMethod} · {order.paymentStatus}</p>
                      </div>
                    </div>

                    <div className="space-y-5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400">Items</p>
                        <div className="mt-2 space-y-2">
                          {order.items.map((item, idx) => (
                            <div key={`${item.productId}-${idx}`} className="flex items-center justify-between gap-3 text-sm">
                              <span className="text-stone-600">{item.name}{item.color ? ` (${item.color})` : ""} × {item.qty}</span>
                              <span className="font-semibold text-vybe-ink">₹{(item.price * item.qty).toLocaleString("en-IN")}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400">Status</p>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="mt-2 w-full rounded-2xl border border-vybe-line px-3 py-2.5 text-sm outline-none focus:border-vybe-accent"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </div>
                    </div>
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
