import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import Field from "../components/FormField";
import { LockIcon } from "../components/Icons";

export default function ForgotPassword() {
  const [step, setStep] = useState("email");
  const [form, setForm] = useState({ email: "", code: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validateEmail = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateCode = () => {
    const errs = {};
    if (!form.code.trim()) errs.code = "Verification code is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateReset = () => {
    const errs = {};
    if (!form.password) errs.password = "Password is required";
    else if (form.password.length < 6) errs.password = "Password must be at least 6 characters";
    if (!form.confirmPassword) errs.confirmPassword = "Please confirm your password";
    else if (form.confirmPassword !== form.password) errs.confirmPassword = "Passwords do not match";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSendCode = async (e) => {
    e.preventDefault();
    setFormError("");
    setInfo("");
    if (!validateEmail()) return;

    setSubmitting(true);
    try {
      const res = await api.forgotPassword({ email: form.email });
      setInfo(`${res.message}${res.verification_code ? ` Demo code: ${res.verification_code}` : ""}`);
      setStep("verify");
      setErrors({});
    } catch (err) {
      setFormError(err.message || "Unable to send reset code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setFormError("");
    setInfo("");
    if (!validateCode()) return;

    setSubmitting(true);
    try {
      const res = await api.verifyResetCode({ email: form.email, code: form.code });
      setInfo(res.message);
      setStep("reset");
      setErrors({});
    } catch (err) {
      setFormError(err.message || "The verification code is invalid.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setFormError("");
    setInfo("");
    if (!validateReset()) return;

    setSubmitting(true);
    try {
      const res = await api.resetPassword({
        email: form.email,
        code: form.code,
        new_password: form.password,
      });
      setInfo(res.message);
      setStep("success");
      setErrors({});
    } catch (err) {
      setFormError(err.message || "Unable to update your password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-vybe py-14 md:py-20">
      <div className="max-w-md mx-auto">
        <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase text-center">Account Help</p>
        <h1 className="text-3xl font-display font-bold text-vybe-ink tracking-tight text-center mt-1">
          {step === "email" && "Forgot Password"}
          {step === "verify" && "Verify Your Email"}
          {step === "reset" && "Set New Password"}
          {step === "success" && "Password Updated"}
        </h1>

        {step === "email" && (
          <form onSubmit={handleSendCode} className="mt-9 flex flex-col gap-4">
            <Field label="Email" type="email" value={form.email} onChange={update("email")} error={errors.email} placeholder="you@example.com" />
            {formError && <p className="text-sm text-red-600 -mt-1">{formError}</p>}
            <button type="submit" disabled={submitting} className="mt-2 py-4 rounded-full bg-vybe-ink text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent transition-all duration-300 ease-smooth disabled:opacity-60">
              {submitting ? "Sending…" : "Send verification code"}
            </button>
          </form>
        )}

        {step === "verify" && (
          <form onSubmit={handleVerifyCode} className="mt-9 flex flex-col gap-4">
            <p className="text-sm text-stone-600">We sent a verification code to <span className="font-semibold text-vybe-ink">{form.email}</span>.</p>
            <Field label="Verification Code" type="text" value={form.code} onChange={update("code")} error={errors.code} placeholder="123456" />
            {info && <p className="text-sm text-vybe-accent -mt-1">{info}</p>}
            {formError && <p className="text-sm text-red-600 -mt-1">{formError}</p>}
            <button type="submit" disabled={submitting} className="mt-2 py-4 rounded-full bg-vybe-ink text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent transition-all duration-300 ease-smooth disabled:opacity-60">
              {submitting ? "Verifying…" : "Verify code"}
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleResetPassword} className="mt-9 flex flex-col gap-4">
            <Field label="New Password" type="password" value={form.password} onChange={update("password")} error={errors.password} placeholder="At least 6 characters" />
            <Field label="Confirm New Password" type="password" value={form.confirmPassword} onChange={update("confirmPassword")} error={errors.confirmPassword} placeholder="Re-enter password" />
            {info && <p className="text-sm text-vybe-accent -mt-1">{info}</p>}
            {formError && <p className="text-sm text-red-600 -mt-1">{formError}</p>}
            <button type="submit" disabled={submitting} className="mt-2 py-4 rounded-full bg-vybe-ink text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent transition-all duration-300 ease-smooth disabled:opacity-60">
              {submitting ? "Updating…" : "Update password"}
            </button>
          </form>
        )}

        {step === "success" && (
          <div className="mt-9 flex flex-col gap-4">
            {info && <p className="text-sm text-vybe-accent">{info}</p>}
            <Link to="/login" className="text-center py-4 rounded-full bg-vybe-ink text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent transition-all duration-300 ease-smooth">
              Back to login
            </Link>
          </div>
        )}

        {step !== "success" && (
          <p className="text-center text-sm text-stone-500 mt-6">
            Remembered your password? <Link to="/login" className="font-semibold text-vybe-accent hover:underline">Log In</Link>
          </p>
        )}

        <div className="flex items-start gap-2 mt-8 p-4 rounded-xl bg-vybe-accent-light text-vybe-accent text-xs leading-relaxed">
          <LockIcon className="shrink-0 mt-0.5" />
          <span>Use the email verification code to reset your password securely.</span>
        </div>
      </div>
    </div>
  );
}
