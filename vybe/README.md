# VYBE — Tech that matches your vibe.

A fully functional e-commerce storefront for VYBE, a Gen-Z electronics brand. Built with
React + Vite + Tailwind CSS + React Router, backed by a real FastAPI + PostgreSQL API
(see the sibling `vybe-backend/` project) for auth, orders, and an admin dashboard.

Cash on Delivery is the only payment method for now — 0 is not wired in yet.

## Running this together with the backend

1. Set up and start `vybe-backend` first (see its own README) — it must be running on
   `http://localhost:8000` (or wherever you point `VITE_API_URL`).
2. Then, in this folder:

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

If your backend runs somewhere other than `http://localhost:8000`, set `VITE_API_URL` in
`.env` before starting the dev server.

To build for production:

```bash
npm run build
npm run preview   # serve the production build locally
```

## Project Structure

```
src/
  api/            client.js — the one place that talks to the FastAPI backend
  components/     Reusable UI (Navbar, Footer, ProductCard, SearchOverlay, icons, product art, etc.)
  context/        React Context providers — Auth, Orders, Addresses (all backend-backed),
                  Cart, Wishlist (still local/localStorage — pre-signup conveniences), Toast
  data/           Product catalogue (35 products, mirrors what's seeded in the database),
                  sample reviews
  pages/          One file per route, including pages/admin/ for the admin dashboard
  App.jsx         Route definitions + provider tree
```

## What's implemented

- Full navigation (desktop + mobile), sticky navbar with active-state highlighting
- Live search across product name / category / description, with a "no results" state
- Shop page with working category, price, and rating filters plus 5 sort modes, all synced to the URL
- Categories page with per-category sections
- Product details page with variant/colour selection, quantity, specs, reviews, related products
- Cart with persistent (localStorage) state, live quantity/remove/totals, free-delivery threshold
- **Real auth**: signup/login hit the FastAPI backend, passwords are bcrypt-hashed server-side,
  sessions are JWT-based
- **Real checkout**: customer info + address, Cash on Delivery only, places an order in
  PostgreSQL via the backend
- Account dashboard, My Orders (pulled live from the backend, with a tracking timeline derived
  from order status), Wishlist (local), Saved Addresses (backend-backed)
- **Admin dashboard** at `/admin` (login at `/admin/login`, seeded admin credentials are in the
  backend README): every signed-up customer and every order, with full customer info, delivery
  address, items, and a status-update control (Pending → Confirmed → Packed → Shipped →
  Delivered)
- Fully responsive: desktop / tablet / mobile, with a mobile hamburger nav

## Product photography

Rather than depending on external stock images (which would break outside this environment),
every product "photo" is rendered as clean, deterministic CSS/SVG studio art
(`src/components/ProductArt.jsx`), keyed by category and a colour theme. Swap `ProductArt`
usages for an `<img>` once real product photography exists.

## Next steps (not built yet, by design)

- Razorpay checkout integration (add an online-payment option alongside COD)
- Password reset / email verification
- Alembic migrations for the backend schema (currently created via `create_all()`)
