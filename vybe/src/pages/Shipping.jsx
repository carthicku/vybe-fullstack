import StaticPage from "./StaticPage";

export default function Shipping() {
  return (
    <StaticPage eyebrow="Delivery Info" title="SHIPPING">
      <p>We ship across India via trusted courier partners. Orders are processed within 24 hours of confirmation.</p>
      <p><strong className="text-vybe-ink">Standard Delivery:</strong> 3–5 business days, free on orders above ₹999.</p>
      <p><strong className="text-vybe-ink">Express Delivery:</strong> 1–2 business days in select metro cities.</p>
      <p>You'll receive tracking details by email and SMS as soon as your order ships. Track any order anytime from My Orders in your account.</p>
    </StaticPage>
  );
}
