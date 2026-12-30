import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from "./StorageUtils";
import { useToast } from "./ToastContext";
import { api } from "../api/client";

function normalizeProduct(product) {
  return {
    ...product,
    price: Number(product.price ?? 0),
    originalPrice: Number(product.originalPrice ?? product.original_price ?? product.price ?? 0),
    discount: Number(product.discount ?? 0),
    rating: Number(product.rating ?? 0),
    reviews: Number(product.reviews ?? 0),
    stock: Number(product.stock ?? 0),
    featured: Boolean(product.featured),
    isNew: Boolean(product.isNew ?? product.is_new),
    trending: Boolean(product.trending),
    colors: Array.isArray(product.colors) ? product.colors : typeof product.colors === "string" ? product.colors.split(",").map((c) => c.trim()).filter(Boolean) : [],
    specifications: typeof product.specifications === "object" && product.specifications ? product.specifications : {},
  };
}

const CartContext = createContext(null);

const DELIVERY_FEE = 49;
const FREE_DELIVERY_THRESHOLD = 999;

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => loadFromStorage(STORAGE_KEYS.CART, []));
  const [productMap, setProductMap] = useState({});
  const { showToast } = useToast();

  useEffect(() => {
    let alive = true;

    async function loadProducts() {
      try {
        const products = await api.getProducts();
        if (!alive) return;
        const map = {};
        (products || []).forEach((p) => {
          map[p.id] = normalizeProduct(p);
        });
        setProductMap(map);
      } catch {
        if (alive) setProductMap({});
      }
    }

    loadProducts();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CART, items);
  }, [items]);

  const addToCart = (product, options = {}) => {
    const { color = product.colors?.[0] || null, qty = 1 } = options;
    setItems((prev) => {
      const key = `${product.id}__${color}`;
      const existing = prev.find((it) => it.key === key);
      if (existing) {
        return prev.map((it) =>
          it.key === key ? { ...it, qty: Math.min(it.qty + qty, 10) } : it
        );
      }
      return [...prev, { key, productId: product.id, color, qty }];
    });
    showToast(`${product.name} added to cart`);
  };

  const removeFromCart = (key) => {
    setItems((prev) => prev.filter((it) => it.key !== key));
  };

  const updateQty = (key, qty) => {
    if (qty < 1) return;
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, qty: Math.min(qty, 10) } : it)));
  };

  const clearCart = () => setItems([]);

  const enrichedItems = useMemo(
    () =>
      items
        .map((it) => {
          const product = productMap[it.productId] || null;
          if (!product) return null;
          return { ...it, product };
        })
        .filter(Boolean),
    [items, productMap]
  );

  const subtotal = useMemo(
    () => enrichedItems.reduce((sum, it) => sum + it.product.price * it.qty, 0),
    [enrichedItems]
  );

  const originalSubtotal = useMemo(
    () => enrichedItems.reduce((sum, it) => sum + (it.product.originalPrice || it.product.price) * it.qty, 0),
    [enrichedItems]
  );

  const discount = Math.max(0, originalSubtotal - subtotal);
  const deliveryFee = enrichedItems.length === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const itemCount = items.reduce((sum, it) => sum + it.qty, 0);

  const value = {
    items: enrichedItems,
    addToCart,
    removeFromCart,
    updateQty,
    clearCart,
    subtotal,
    discount,
    deliveryFee,
    total,
    itemCount,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
