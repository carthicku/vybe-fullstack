import { useEffect, useState } from "react";
import { adminApi } from "../../api/adminApi";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        const data = await adminApi.getUsers();
        setUsers(data || []);
        setError("");
      } catch (err) {
        setError(err.message || "Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-vybe-ink">Users</h1>
        <p className="text-sm text-stone-500">Customer accounts and saved addresses.</p>
      </div>

      {error && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      {loading ? (
        <div className="rounded-3xl border border-vybe-line bg-white p-8 text-center text-sm text-stone-500">Loading users…</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {users.length === 0 && <div className="rounded-3xl border border-vybe-line bg-white p-8 text-sm text-stone-500 md:col-span-2">No customers found.</div>}
          {users.map((user) => (
            <div key={user.id} className="rounded-3xl border border-vybe-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-vybe-ink">{user.name}</p>
                  <p className="text-sm text-stone-500">{user.email}</p>
                </div>
                <span className="rounded-full bg-vybe-accent-light px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-vybe-accent">
                  Customer
                </span>
              </div>

              <div className="mt-4 grid gap-2 text-sm text-stone-600">
                <p><span className="font-semibold text-vybe-ink">Phone:</span> {user.phone}</p>
                <p><span className="font-semibold text-vybe-ink">Orders:</span> {user.orderCount}</p>
                <p><span className="font-semibold text-vybe-ink">Joined:</span> {new Date(user.createdAt).toLocaleDateString("en-IN")}</p>
              </div>

              {user.addresses?.length > 0 && (
                <div className="mt-4 border-t border-vybe-line pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400">Addresses</p>
                  <div className="mt-2 space-y-2 text-sm text-stone-600">
                    {user.addresses.map((address) => (
                      <p key={address.id}>
                        {address.label}: {address.street}, {address.city}, {address.state} {address.pin}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
