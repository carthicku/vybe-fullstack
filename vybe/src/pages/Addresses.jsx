import { useState } from "react";
import { Link } from "react-router-dom";
import { useAddresses } from "../context/AddressContext";
import { ArrowLeft, TrashIcon, PlusIcon } from "../components/Icons";
import Field from "../components/FormField";

export default function Addresses() {
  const { addresses, addAddress, removeAddress } = useAddresses();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: "", street: "", city: "", state: "", pin: "" });
  const [errors, setErrors] = useState({});

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.label.trim()) errs.label = "Label is required";
    if (!form.street.trim()) errs.street = "Street address is required";
    if (!form.city.trim()) errs.city = "City is required";
    if (!form.state.trim()) errs.state = "State is required";
    if (!/^\d{6}$/.test(form.pin.trim())) errs.pin = "Enter a valid 6-digit PIN code";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await addAddress(form);
      setForm({ label: "", street: "", city: "", state: "", pin: "" });
      setShowForm(false);
    } catch (err) {
      setErrors({ pin: err.message || "Could not save address. Please try again." });
    }
  };

  return (
    <div className="container-vybe py-10 md:py-14">
      <Link to="/account" className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-vybe-ink mb-6">
        <ArrowLeft width={16} height={16} /> Back to Account
      </Link>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase">Delivery</p>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-vybe-ink tracking-tight">SAVED ADDRESSES</h1>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-vybe-ink text-white text-sm font-semibold hover:bg-vybe-accent transition-colors"
        >
          <PlusIcon width={14} height={14} /> Add Address
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-8 bg-white border border-vybe-line rounded-2xl p-6 grid sm:grid-cols-2 gap-4 max-w-2xl">
          <div className="sm:col-span-2">
            <Field label="Label (e.g. Home, Work)" value={form.label} onChange={update("label")} error={errors.label} placeholder="Home" />
          </div>
          <div className="sm:col-span-2">
            <Field label="House / Street" value={form.street} onChange={update("street")} error={errors.street} placeholder="Flat, building, street" />
          </div>
          <Field label="City" value={form.city} onChange={update("city")} error={errors.city} placeholder="City" />
          <Field label="State" value={form.state} onChange={update("state")} error={errors.state} placeholder="State" />
          <Field label="PIN Code" value={form.pin} onChange={update("pin")} error={errors.pin} placeholder="560001" />
          <div className="sm:col-span-2 flex gap-3 mt-2">
            <button type="submit" className="flex-1 py-3 rounded-full bg-vybe-accent text-white text-sm font-semibold hover:bg-vybe-accent-dark transition-colors">
              Save Address
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-full border border-vybe-line text-sm font-semibold text-stone-600">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid sm:grid-cols-2 gap-4 mt-8 max-w-3xl">
        {addresses.map((a) => (
          <div key={a.id} className="bg-white border border-vybe-line rounded-2xl p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-vybe-ink">{a.label}</span>
              <button onClick={() => removeAddress(a.id)} aria-label="Remove address" className="text-stone-300 hover:text-red-500 transition-colors">
                <TrashIcon />
              </button>
            </div>
            <p className="text-sm text-stone-500 leading-relaxed">
              {a.street}, {a.city}, {a.state} {a.pin}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
