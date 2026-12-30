export default function SectionHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="flex items-end justify-between gap-6 mb-8 md:mb-10">
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase mb-2">{eyebrow}</p>
        )}
        <h2 className="text-2xl md:text-4xl font-display font-bold text-vybe-ink tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm md:text-base text-stone-500 mt-2 max-w-xl">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
