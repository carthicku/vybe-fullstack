import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LockIcon } from "../components/Icons";
import Field from "../components/FormField";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email";
    if (!form.phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ""))) errs.phone = "Enter a valid 10-digit phone number";
    if (!form.password) errs.password = "Password is required";
    else if (form.password.length < 6) errs.password = "Password must be at least 6 characters";
    if (form.confirmPassword !== form.password) errs.confirmPassword = "Passwords do not match";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    setSubmitting(true);
    const result = await signup(form);
    setSubmitting(false);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    navigate("/account");
  };

  return (
    <div className="container-vybe py-14 md:py-20">
      <div className="max-w-md mx-auto">
        <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase text-center">Join VYBE</p>
        <h1 className="text-3xl font-display font-bold text-vybe-ink tracking-tight text-center mt-1">SIGN UP</h1>

        <form onSubmit={handleSubmit} className="mt-9 flex flex-col gap-4">
          <Field label="Full Name" type="text" value={form.name} onChange={update("name")} error={errors.name} placeholder="Your name" />
          <Field label="Email" type="email" value={form.email} onChange={update("email")} error={errors.email} placeholder="you@example.com" />
          <Field label="Phone" type="tel" value={form.phone} onChange={update("phone")} error={errors.phone} placeholder="98765 43210" />
          <Field label="Password" type="password" value={form.password} onChange={update("password")} error={errors.password} placeholder="At least 6 characters" />
          <Field label="Confirm Password" type="password" value={form.confirmPassword} onChange={update("confirmPassword")} error={errors.confirmPassword} placeholder="Re-enter password" />

          {formError && <p className="text-sm text-red-600 -mt-1">{formError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 py-4 rounded-full bg-vybe-ink text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent transition-all duration-300 ease-smooth disabled:opacity-60"
          >
            {submitting ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-stone-500 mt-6">
          Already have an account? <Link to="/login" className="font-semibold text-vybe-accent hover:underline">Log In</Link>
        </p>

        <div className="flex items-start gap-2 mt-8 p-4 rounded-xl bg-vybe-accent-light text-vybe-accent text-xs leading-relaxed">
          <LockIcon className="shrink-0 mt-0.5" />
          <span>Your account is created on the VYBE server and your password is securely hashed — it is never stored in plain text.</span>
        </div>
      </div>
    </div>
  );
}
