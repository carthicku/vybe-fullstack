import { useState } from "react";
import StaticPage from "./StaticPage";
import { ChevronDown } from "../components/Icons";

const FAQ_ITEMS = [
  { q: "How long does delivery take?", a: "Standard delivery takes 3–5 business days across India. Express options are available in select cities." },
  { q: "What is your return policy?", a: "You can return unused products in original packaging within 7 days of delivery for a full refund." },
  { q: "Do VYBE products come with a warranty?", a: "Most products carry a 6-month to 1-year warranty against manufacturing defects. Check each product's specification for details." },
  { q: "Which payment methods are supported?", a: "UPI, credit/debit cards, and net banking. Our checkout currently uses a demo payment flow while we finish integrating Razorpay." },
  { q: "How do I track my order?", a: "Go to My Orders in your account and click Track Order on any active order." },
];

export default function FAQs() {
  const [open, setOpen] = useState(null);

  return (
    <StaticPage eyebrow="Need Help?" title="FAQs">
      <div className="flex flex-col divide-y divide-vybe-line border-t border-b border-vybe-line">
        {FAQ_ITEMS.map((item, i) => (
          <div key={i}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between py-4 text-left"
            >
              <span className="text-sm font-semibold text-vybe-ink pr-4">{item.q}</span>
              <ChevronDown className={`text-stone-400 shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
            </button>
            {open === i && <p className="text-sm text-stone-500 pb-4 leading-relaxed animate-fadeIn">{item.a}</p>}
          </div>
        ))}
      </div>
    </StaticPage>
  );
}
