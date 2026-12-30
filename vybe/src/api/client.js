// Thin fetch wrapper for the VYBE FastAPI backend.
// Base URL is read from Vite env so it's easy to point at a different
// host in production (see .env.example).

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const TOKEN_KEY = "vybe_api_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no JSON body (e.g. 204)
  }

  if (!res.ok) {
    const message = data?.detail || `Request failed (${res.status})`;
    const err = new Error(typeof message === "string" ? message : JSON.stringify(message));
    err.status = res.status;
    throw err;
  }

  return data;
}

// Keep local previews browsable when FastAPI is offline. Preserve HTTP errors.
async function readCatalog(path, preview) {
  try {
    return await request(path);
  } catch (error) {
    if (!import.meta.env.DEV || import.meta.env.VITE_API_URL || !(error instanceof TypeError)) throw error;
    return preview(await import("../data/products"));
  }
}

export const api = {
  signup: (payload) => request("/auth/signup", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  forgotPassword: (payload) => request("/auth/forgot-password", { method: "POST", body: payload }),
  verifyResetCode: (payload) => request("/auth/verify-reset-code", { method: "POST", body: payload }),
  resetPassword: (payload) => request("/auth/reset-password", { method: "POST", body: payload }),
  me: () => request("/auth/me", { auth: true }),

  createPaymentOrder: (amount) => request("/payments/create-order", { method: "POST", body: { amount } }),
  verifyPayment: (payload) => request("/payments/verify", { method: "POST", body: payload }),

  getProducts: (category) => readCatalog(
    `/products${category ? `?category=${category}` : ""}`,
    (catalog) => category ? catalog.getProductsByCategory(category) : catalog.PRODUCTS
  ),
  getProduct: (id) => readCatalog(`/products/${id}`, (catalog) => catalog.getProductById(id) ?? null),

  createOrder: (payload) => request("/orders", { method: "POST", body: payload, auth: true }),
  myOrders: () => request("/orders/my", { auth: true }),

  listAddresses: () => request("/addresses", { auth: true }),
  addAddress: (payload) => request("/addresses", { method: "POST", body: payload, auth: true }),
  removeAddress: (id) => request(`/addresses/${id}`, { method: "DELETE", auth: true }),

  adminListUsers: () => request("/admin/users", { auth: true }),
  adminListOrders: () => request("/admin/orders", { auth: true }),
  adminUpdateOrderStatus: (orderId, status) =>
    request(`/admin/orders/${orderId}/status?status=${encodeURIComponent(status)}`, { method: "PATCH", auth: true }),
};
