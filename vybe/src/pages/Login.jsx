import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LockIcon } from "../components/Icons";
import Field from "../components/FormField";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email";
    if (!form.password) errs.password = "Password is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    setSubmitting(true);
    const result = await login(form);
    setSubmitting(false);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    if (result.user?.is_admin) {
      navigate("/admin");
      return;
    }

    navigate(location.state?.from || "/account");
  };

  return (
    <div className="container-vybe py-14 md:py-20">
      <div className="max-w-md mx-auto">
        <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase text-center">Welcome Back</p>
        <h1 className="text-3xl font-display font-bold text-vybe-ink tracking-tight text-center mt-1">LOG IN</h1>

        <form onSubmit={handleSubmit} className="mt-9 flex flex-col gap-4">
          <Field label="Email" type="email" value={form.email} onChange={update("email")} error={errors.email} placeholder="you@example.com" />
          <Field label="Password" type="password" value={form.password} onChange={update("password")} error={errors.password} placeholder="••••••••" />

          {formError && <p className="text-sm text-red-600 -mt-1">{formError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 py-4 rounded-full bg-vybe-ink text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent transition-all duration-300 ease-smooth disabled:opacity-60"
          >
            {submitting ? "Logging in…" : "Log In"}
          </button>
        </form>

        <div className="mt-6 text-right">
          <Link to="/forgot-password" className="text-sm font-semibold text-vybe-accent hover:underline">Forgot password?</Link>
        </div>

        <p className="text-center text-sm text-stone-500 mt-6">
          Don't have an account? <Link to="/signup" className="font-semibold text-vybe-accent hover:underline">Sign Up</Link>
        </p>

        <div className="flex items-start gap-2 mt-8 p-4 rounded-xl bg-vybe-accent-light text-vybe-accent text-xs leading-relaxed">
          <LockIcon className="shrink-0 mt-0.5" />
          <span>Your account is created on the VYBE server and your password is securely hashed — it is never stored in plain text.</span>
        </div>
      </div>
    </div>
  );
}
