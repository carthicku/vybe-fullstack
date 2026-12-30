import { useEffect, useState } from "react";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { ChevronDown } from "../../components/Icons";

const TABS = ["Orders", "Customers"];
const STATUS_OPTIONS = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"];
const STATUS_STYLES = {
  Pending: "bg-stone-100 text-stone-600",
  Confirmed: "bg-sky-50 text-sky-600",
  Packed: "bg-amber-50 text-amber-600",
  Shipped: "bg-vybe-accent-light text-vybe-accent",
  Delivered: "bg-emerald-50 text-emerald-600",
  Cancelled: "bg-red-50 text-red-500",
};

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState("Orders");
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [error, setError] = useState("");

  const loadAll = () => {
    setLoading(true);
    Promise.all([api.adminListOrders(), api.adminListUsers()])
      .then(([o, u]) => {
        setOrders(o);
        setUsers(u);
      })
      .catch((err) => setError(err.message || "Failed to load admin data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const updated = await api.adminUpdateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      setError(err.message || "Could not update order status");
    }
  };

  return (
    <div className="min-h-screen bg-vybe-paper">
      <header className="bg-white border-b border-vybe-line">
        <div className="container-vybe h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-display font-bold text-vybe-ink">VYBE</span>
            <span className="text-xs font-semibold text-vybe-accent bg-vybe-accent-light px-2 py-0.5 rounded-full">ADMIN</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-stone-500 hidden sm:inline">{user?.name}</span>
            <button onClick={logout} className="text-sm font-semibold text-red-600 hover:underline">Log Out</button>
          </div>
        </div>
      </header>

      <div className="container-vybe py-10">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-vybe-ink tracking-tight mb-1">Dashboard</h1>
        <p className="text-sm text-stone-500 mb-8">{orders.length} orders · {users.length} customers</p>

        <div className="flex items-center gap-2 mb-6 border-b border-vybe-line">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${
                tab === t ? "border-vybe-accent text-vybe-accent" : "border-transparent text-stone-400 hover:text-vybe-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
        {loading && <p className="text-sm text-stone-400">Loading…</p>}

        {!loading && tab === "Orders" && (
          <div className="flex flex-col gap-4">
            {orders.length === 0 && <p className="text-sm text-stone-400">No orders yet.</p>}
            {orders.map((order) => {
              const isOpen = expanded === order.id;
              return (
                <div key={order.id} className="bg-white border border-vybe-line rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setExpanded(isOpen ? null : order.id)}
                    className="w-full flex flex-wrap items-center justify-between gap-3 p-5 text-left"
                  >
                    <div>
                      <p className="text-sm font-semibold text-vybe-ink">#{order.orderNumber}</p>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {order.customerName} · {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${STATUS_STYLES[order.status]}`}>
                        {order.status}
                      </span>
                      <span className="text-sm font-semibold text-vybe-ink">₹{order.total.toLocaleString("en-IN")}</span>
                      <ChevronDown className={`text-stone-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 border-t border-vybe-line pt-5 grid md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400 mb-2">Customer</p>
                        <p className="text-sm font-medium text-vybe-ink">{order.customerName}</p>
                        <p className="text-sm text-stone-500">{order.customerEmail}</p>
                        <p className="text-sm text-stone-500">{order.customerPhone}</p>

                        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400 mb-2 mt-5">Delivery Address</p>
                        <p className="text-sm text-vybe-ink">
                          {order.addressStreet}, {order.addressCity}, {order.addressState} {order.addressPin}
                        </p>

                        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400 mb-2 mt-5">Payment</p>
                        <p className="text-sm text-vybe-ink">{order.paymentMethod} · {order.paymentStatus}</p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400 mb-2">Items</p>
                        <div className="flex flex-col gap-2 mb-5">
                          {order.items.map((it, i) => (
                            <div key={i} className="flex justify-between text-sm">
                              <span className="text-stone-600">{it.name}{it.color ? ` (${it.color})` : ""} × {it.qty}</span>
                              <span className="font-medium text-vybe-ink">₹{(it.price * it.qty).toLocaleString("en-IN")}</span>
                            </div>
                          ))}
                        </div>

                        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400 mb-2">Update Status</p>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="border border-vybe-line rounded-full px-4 py-2 text-sm outline-none focus:border-vybe-accent"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!loading && tab === "Customers" && (
          <div className="grid md:grid-cols-2 gap-4">
            {users.length === 0 && <p className="text-sm text-stone-400">No customers yet.</p>}
            {users.map((u) => (
              <div key={u.id} className="bg-white border border-vybe-line rounded-2xl p-5">
                <p className="text-sm font-semibold text-vybe-ink">{u.name}</p>
                <p className="text-sm text-stone-500">{u.email}</p>
                <p className="text-sm text-stone-500">{u.phone}</p>
                <p className="text-xs text-stone-400 mt-2">
                  Joined {new Date(u.createdAt).toLocaleDateString("en-IN")} · {u.orderCount} order{u.orderCount === 1 ? "" : "s"}
                </p>
                {u.addresses.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-vybe-line">
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-400 mb-1.5">Saved Addresses</p>
                    {u.addresses.map((a) => (
                      <p key={a.id} className="text-xs text-stone-500">
                        {a.label}: {a.street}, {a.city}, {a.state} {a.pin}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
