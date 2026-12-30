import { useState } from "react";
import StaticPage from "./StaticPage";
import Field from "../components/FormField";
import { useToast } from "../context/ToastContext";
import { MailIcon, PhoneIcon } from "../components/Icons";

export default function Contact() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSent(true);
    showToast("Message sent — we'll get back to you soon");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <StaticPage eyebrow="Get In Touch" title="CONTACT US">
      <div className="flex flex-col gap-2 text-vybe-ink text-sm mb-4">
        <div className="flex items-center gap-2"><MailIcon /> support@vybe.in</div>
        <div className="flex items-center gap-2"><PhoneIcon /> +91 98765 43210</div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
        <Field label="Name" value={form.name} onChange={update("name")} placeholder="Your name" required />
        <Field label="Email" type="email" value={form.email} onChange={update("email")} placeholder="you@example.com" required />
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-vybe-ink">Message</span>
          <textarea
            value={form.message}
            onChange={update("message")}
            rows={5}
            required
            placeholder="How can we help?"
            className="border border-vybe-line rounded-xl px-4 py-3.5 text-sm outline-none focus:border-vybe-accent transition-colors resize-none"
          />
        </label>
        <button type="submit" className="self-start px-7 py-3.5 rounded-full bg-vybe-ink text-white text-sm font-semibold uppercase tracking-wide hover:bg-vybe-accent transition-colors">
          Send Message
        </button>
        {sent && <p className="text-sm text-emerald-600">Thanks — we typically reply within 24 hours.</p>}
      </form>
    </StaticPage>
  );
}
