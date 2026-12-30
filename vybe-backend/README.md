# VYBE Backend

FastAPI + PostgreSQL backend for the VYBE storefront. Handles real signup/login (hashed
passwords + JWT), product catalogue, and Cash-on-Delivery orders — with an admin API that
powers the `/admin` dashboard baked into the React app.

Razorpay/online payment is intentionally **not** wired in yet — all orders are COD.

## 1. Prerequisites

- Python 3.11+
- PostgreSQL 14+ running locally (or update `DATABASE_URL` to point elsewhere)

## 2. Setup

```bash
cd vybe-backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create the database:

```bash
createdb vybe_db
# or: psql -c "CREATE DATABASE vybe_db;"
```

Copy `.env.example` to `.env` and adjust if your Postgres user/password/port differ:

```bash
cp .env.example .env
```

## 3. Seed the database

Creates all tables, loads the 35 VYBE products, and creates one admin account
(from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`):

```bash
python seed.py
```

Safe to re-run — it skips rows that already exist.

## 4. Run the server

```bash
uvicorn app.main:app --reload --port 8000
```

API docs (interactive): http://localhost:8000/docs

## Default admin login

```
Email:    admin@vybe.in
Password: VybeAdmin@123
```

Change these in `.env` before you seed, or update the admin user's password directly in the
database later. **Change this password before any real deployment.**

## Endpoints

| Method | Path                          | Auth        | Purpose                                  |
|--------|-------------------------------|-------------|-------------------------------------------|
| POST   | /auth/signup                  | —           | Create account, returns JWT               |
| POST   | /auth/login                   | —           | Log in, returns JWT                       |
| GET    | /auth/me                      | user        | Current user profile                      |
| GET    | /products                     | —           | List products (optional `?category=`)     |
| GET    | /products/{id}                | —           | Single product                            |
| POST   | /orders                       | user        | Place a COD order                         |
| GET    | /orders/my                    | user        | Current user's orders                     |
| GET    | /orders/{id}                  | user/admin  | One order (owner or admin only)           |
| GET    | /addresses                    | user        | Current user's saved addresses            |
| POST   | /addresses                    | user        | Save a new address                        |
| DELETE | /addresses/{id}               | user        | Remove a saved address                    |
| GET    | /admin/users                  | admin       | Every signed-up customer + their orders   |
| GET    | /admin/orders                 | admin       | Every order, full customer/delivery detail|
| PATCH  | /admin/orders/{id}/status      | admin       | Update an order's status                  |

## How auth works

- Passwords are hashed with bcrypt before being stored — never in plain text.
- Login returns a JWT (7-day expiry by default) that the frontend stores and sends as
  `Authorization: Bearer <token>` on every authenticated request.
- `is_admin` is a boolean on the `users` table. The seeded admin account has it set to `true`;
  regular signups always default to `false`. There's no signup flow for admins — promote a
  user by setting `is_admin = true` directly in the database if you need a second admin.

## Notes for going further

- **Razorpay**: not implemented. When ready, add a `POST /orders/{id}/pay` flow that creates a
  Razorpay order, verifies the webhook signature, and flips `payment_status` to `Paid`.
- **Migrations**: tables are created via `Base.metadata.create_all()` for simplicity. For a
  real production setup, switch to Alembic migrations so schema changes are tracked.
- **CORS**: origins are read from `CORS_ORIGINS` in `.env` — add your deployed frontend URL
  there before going live.
