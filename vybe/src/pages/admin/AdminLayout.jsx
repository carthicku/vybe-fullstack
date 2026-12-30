import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/admin" },
  { label: "Products", to: "/admin/products" },
  { label: "Orders", to: "/admin/orders" },
  { label: "Users", to: "/admin/users" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-vybe-paper">
      <header className="border-b border-vybe-line bg-white/90 backdrop-blur-sm sticky top-0 z-20">
        <div className="container-vybe h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold text-vybe-ink">VYBE</span>
            <span className="rounded-full bg-vybe-accent-light px-2 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-vybe-accent">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/shop", { replace: false })}
              className="rounded-full border border-vybe-line bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-vybe-ink transition hover:border-vybe-accent hover:text-vybe-accent"
            >
              ← Back to Shop
            </button>
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-sm font-semibold text-vybe-ink">{user?.name || "Admin"}</span>
              <span className="text-xs text-stone-500">Store operations</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container-vybe py-8">
        <div className="grid gap-6 lg:grid-cols-[255px_minmax(0,1fr)]">
          <aside className="bg-white border border-vybe-line rounded-3xl p-3 shadow-card h-fit">
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/admin"}
                  className={({ isActive }) =>
                    `rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "bg-vybe-accent text-white shadow-card"
                        : "text-stone-600 hover:bg-vybe-accent-light hover:text-vybe-accent"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </aside>

          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
