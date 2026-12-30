import { getToken } from "./client";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request(path, { method = "GET", body, headers = {} } = {}) {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = data?.detail || `Request failed (${res.status})`;
    const error = new Error(typeof message === "string" ? message : JSON.stringify(message));
    error.status = res.status;
    throw error;
  }

  return data;
}

export const adminApi = {
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  getProducts: () => request("/admin/products"),
  createProduct: (payload) => request("/admin/products", { method: "POST", body: payload }),
  async updateProduct(id, payload) {
    try {
      return await request(`/admin/products/${id}`, { method: "PUT", body: payload });
    } catch (error) {
      if (error.status === 405 || error.status === 404 || error.status === 422) {
        return request(`/admin/products/${id}`, { method: "PATCH", body: payload });
      }
      throw error;
    }
  },
  deleteProduct: (id) => request(`/admin/products/${id}`, { method: "DELETE" }),
  getInventory: () => request("/admin/inventory"),
  updateStock: (id, stock) => request(`/admin/products/${id}/stock`, { method: "PATCH", body: { stock } }),
  getUsers: () => request("/admin/users"),
  getOrders: () => request("/admin/orders"),
  updateOrderStatus: (orderId, status) => request(`/admin/orders/${orderId}/status?status=${encodeURIComponent(status)}`, { method: "PATCH" }),
};
