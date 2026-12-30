export default function FormField({ label, error, ...props }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-vybe-ink">{label}</span>
      <input
        {...props}
        className={`border rounded-xl px-4 py-3.5 text-sm outline-none transition-colors ${
          error ? "border-red-400" : "border-vybe-line focus:border-vybe-accent"
        }`}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </label>
  );
}
