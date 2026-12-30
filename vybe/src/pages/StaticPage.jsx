// Lightweight, reusable shell for simple informational pages
// (About, Contact, Shipping, Returns, FAQs, Privacy, Terms).
export default function StaticPage({ eyebrow, title, children }) {
  return (
    <div className="container-vybe py-14 md:py-20">
      <div className="max-w-2xl">
        {eyebrow && <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase">{eyebrow}</p>}
        <h1 className="text-3xl md:text-4xl font-display font-bold text-vybe-ink tracking-tight mt-1 mb-8">{title}</h1>
        <div className="flex flex-col gap-4 text-sm md:text-[15px] text-stone-600 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
