import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container-vybe py-32 text-center">
      <p className="text-6xl font-display font-bold text-vybe-accent mb-4">404</p>
      <p className="text-lg font-semibold text-vybe-ink mb-2">Page not found</p>
      <p className="text-sm text-stone-500 mb-8">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="inline-block px-7 py-3.5 rounded-full bg-vybe-ink text-white text-sm font-semibold uppercase tracking-wide hover:bg-vybe-accent transition-colors">
        Back to Home
      </Link>
    </div>
  );
}
