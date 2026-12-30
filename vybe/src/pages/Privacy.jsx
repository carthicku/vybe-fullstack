import StaticPage from "./StaticPage";

export default function Privacy() {
  return (
    <StaticPage eyebrow="Legal" title="PRIVACY POLICY">
      <p>This is a prototype storefront. Account details, cart, and wishlist data are currently stored only in your browser's local storage and are never transmitted to a server.</p>
      <p>When VYBE's backend goes live, this page will be updated to reflect how customer data is collected, stored, and protected under a full FastAPI + PostgreSQL infrastructure.</p>
      <p>We will never sell your personal information to third parties.</p>
    </StaticPage>
  );
}
