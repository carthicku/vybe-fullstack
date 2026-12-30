import { Link } from "react-router-dom";
import { InstagramIcon, TwitterIcon, FacebookIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-vybe-line mt-16">
      <div className="container-vybe py-14 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="wordmark">VYBE</Link>
            <p className="text-sm text-stone-500 mt-3 max-w-[220px] leading-relaxed">
              Audio, watches and everyday accessories.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <SocialIcon href="#"><InstagramIcon /></SocialIcon>
              <SocialIcon href="#"><TwitterIcon /></SocialIcon>
              <SocialIcon href="#"><FacebookIcon /></SocialIcon>
            </div>
          </div>

          <FooterCol
            title="Shop"
            links={[
              { label: "All Products", to: "/shop" },
              { label: "Earphones", to: "/shop?category=earphones" },
              { label: "Smart Watches", to: "/shop?category=smart-watches" },
              { label: "Chargers", to: "/shop?category=chargers" },
              { label: "Cables", to: "/shop?category=cables" },
              { label: "Accessories", to: "/shop?category=accessories" },
            ]}
          />

          <FooterCol
            title="Help"
            links={[
              { label: "Contact", to: "/contact" },
              { label: "Shipping", to: "/shipping" },
              { label: "Returns", to: "/returns" },
              { label: "FAQs", to: "/faqs" },
            ]}
          />

          <FooterCol
            title="Company"
            links={[
              { label: "About", to: "/about" },
              { label: "Privacy", to: "/privacy" },
              { label: "Terms", to: "/terms" },
            ]}
          />
        </div>

        <div className="mt-14 pt-6 border-t border-vybe-line flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-stone-400">© 2026 VYBE. All rights reserved.</p>
          <p className="text-xs text-stone-400">Prices in INR. Prototype build — payments not yet live.</p>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ href, children }) {
  return (
    <a
      href={href}
      onClick={(e) => e.preventDefault()}
      className="w-9 h-9 rounded-full border border-vybe-line flex items-center justify-center text-vybe-ink hover:border-vybe-accent hover:text-vybe-accent transition-colors"
    >
      {children}
    </a>
  );
}

function FooterCol({ title, links }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-vybe-ink mb-4">{title}</h4>
      <ul className="flex flex-col gap-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="text-sm text-stone-500 hover:text-vybe-accent transition-colors">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
