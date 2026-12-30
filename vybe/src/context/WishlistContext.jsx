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

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(() => loadFromStorage(STORAGE_KEYS.WISHLIST, []));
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
    saveToStorage(STORAGE_KEYS.WISHLIST, ids);
  }, [ids]);

  const isWishlisted = (productId) => ids.includes(productId);

  const toggleWishlist = (product) => {
    const alreadyWishlisted = ids.includes(product.id);
    setIds((prev) =>
      alreadyWishlisted ? prev.filter((id) => id !== product.id) : [...prev, product.id]
    );
    showToast(alreadyWishlisted ? `Removed ${product.name} from wishlist` : `Added ${product.name} to wishlist`);
  };

  const products = useMemo(() => ids.map((id) => productMap[id]).filter(Boolean), [ids, productMap]);

  return (
    <WishlistContext.Provider value={{ ids, products, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
