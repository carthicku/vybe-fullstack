import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Field from "../../components/FormField";
import { LockIcon } from "../../components/Icons";

export default function AdminLogin() {
  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const result = await login(form);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate("/admin");
  };

  return (
    <div className="min-h-screen bg-vybe-ink flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white rounded-3xl p-8">
        <div className="flex items-center gap-2 justify-center mb-1">
          <span className="text-xl font-display font-bold text-vybe-ink">VYBE</span>
          <span className="text-xs font-semibold text-vybe-accent bg-vybe-accent-light px-2 py-0.5 rounded-full">ADMIN</span>
        </div>
        <p className="text-sm text-stone-400 text-center mb-8">Sign in to view customers and orders</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Admin Email" type="email" value={form.email} onChange={update("email")} placeholder="admin@vybe.in" />
          <Field label="Password" type="password" value={form.password} onChange={update("password")} placeholder="••••••••" />
          {error && <p className="text-sm text-red-600 -mt-1">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 py-3.5 rounded-full bg-vybe-ink text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent transition-colors disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div className="flex items-start gap-2 mt-6 p-3 rounded-xl bg-vybe-accent-light text-vybe-accent text-xs leading-relaxed">
          <LockIcon className="shrink-0 mt-0.5" />
          <span>This area is restricted to VYBE store admins only.</span>
        </div>
      </div>
    </div>
  );
}
