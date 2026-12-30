import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAddresses } from "../context/AddressContext";
import { useWishlist } from "../context/WishlistContext";
import { useOrders } from "../context/OrdersContext";
import { ChevronRight } from "../components/Icons";

export default function Account() {
  const { user } = useAuth();
  const { addresses } = useAddresses();
  const { products: wishlistProducts } = useWishlist();
  const { orders } = useOrders();

  return (
    <div className="container-vybe py-10 md:py-14">
      <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase">Account</p>
      <h1 className="text-3xl md:text-4xl font-display font-bold text-vybe-ink tracking-tight">MY ACCOUNT</h1>
      <p className="text-sm text-stone-500 mt-2">Welcome back, {user.name.split(" ")[0]}.</p>

      <div className="grid md:grid-cols-3 gap-6 mt-10">
        <div className="md:col-span-2 flex flex-col gap-6">
          <div className="bg-white border border-vybe-line rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-vybe-ink mb-4">Profile Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <InfoRow label="Name" value={user.name} />
              <InfoRow label="Email" value={user.email} />
              <InfoRow label="Phone" value={user.phone || "Not provided"} />
            </div>
          </div>

          <div className="bg-white border border-vybe-line rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-vybe-ink">Saved Addresses</h2>
              <Link to="/account/addresses" className="text-xs font-semibold text-vybe-accent hover:underline">Manage</Link>
            </div>
            {addresses.length === 0 ? (
              <p className="text-sm text-stone-400">No saved addresses yet.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {addresses.slice(0, 2).map((a) => (
                  <div key={a.id} className="text-sm text-stone-600 border-b border-vybe-line last:border-0 pb-3 last:pb-0">
                    <span className="font-medium text-vybe-ink">{a.label}</span> — {a.street}, {a.city}, {a.state} {a.pin}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-vybe-line rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-vybe-ink mb-3">Account Settings</h2>
            <p className="text-sm text-stone-500 leading-relaxed">
              Profile editing, password changes, and notification preferences are coming soon.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <QuickLink to="/account/orders" label="My Orders" count={orders.length} />
          <QuickLink to="/account/wishlist" label="Wishlist" count={wishlistProducts.length} />
          <QuickLink to="/account/addresses" label="Saved Addresses" count={addresses.length} />
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-stone-400 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-sm font-medium text-vybe-ink">{value}</p>
    </div>
  );
}

function QuickLink({ to, label, count }) {
  return (
    <Link to={to} className="flex items-center justify-between bg-white border border-vybe-line rounded-2xl p-5 hover:border-vybe-accent transition-colors group">
      <div>
        <p className="text-sm font-semibold text-vybe-ink">{label}</p>
        <p className="text-xs text-stone-400 mt-0.5">{count} {count === 1 ? "item" : "items"}</p>
      </div>
      <ChevronRight className="text-stone-300 group-hover:text-vybe-accent group-hover:translate-x-0.5 transition-all" />
    </Link>
  );
}
