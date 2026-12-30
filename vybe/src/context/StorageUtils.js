// Small localStorage helpers shared by contexts.
// Centralised here so it's easy to swap for API calls once FastAPI exists.

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full / unavailable — fail silently in prototype
  }
}

export const STORAGE_KEYS = {
  CART: "vybe_cart_v1",
  WISHLIST: "vybe_wishlist_v1",
  AUTH_USER: "vybe_auth_user_v1",
  AUTH_USERS_DB: "vybe_users_db_v1",
  ORDERS: "vybe_orders_v1",
  ADDRESSES: "vybe_addresses_v1",
};
