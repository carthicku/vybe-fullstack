import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCategoryName } from "../data/products";
import { SearchIcon, CloseIcon } from "./Icons";
import ProductArt from "./ProductArt";
import { api } from "../api/client";

function normalizeProduct(product) {
  return {
    ...product,
    price: Number(product.price ?? 0),
    originalPrice: Number(product.originalPrice ?? product.original_price ?? product.price ?? 0),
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

export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;

    let alive = true;
    async function loadProducts() {
      try {
        const data = await api.getProducts();
        if (!alive) return;
        setProducts((data || []).map(normalizeProduct));
      } catch {
        if (alive) setProducts([]);
      }
    }

    loadProducts();
    return () => { alive = false; };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      setQuery("");
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        getCategoryName(p.category).toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query, products]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] animate-fadeIn">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-h-[85vh] overflow-y-auto shadow-card-hover animate-slideDown">
        <div className="container-vybe py-6">
          <div className="flex items-center gap-4 border-b border-vybe-line pb-4">
            <SearchIcon className="text-stone-400 shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim()) {
                  navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
                  onClose();
                }
              }}
              type="text"
              placeholder="Search earphones, chargers, watches..."
              className="flex-1 text-lg md:text-xl outline-none placeholder:text-stone-300 bg-transparent"
            />
            <button onClick={onClose} aria-label="Close search" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-vybe-paper transition-colors shrink-0">
              <CloseIcon />
            </button>
          </div>

          <div className="pt-6">
            {query.trim() === "" && (
              <div className="text-sm text-stone-400 py-10 text-center">
                Start typing to search across all VYBE products.
              </div>
            )}

            {query.trim() !== "" && results.length === 0 && (
              <div className="py-14 text-center">
                <p className="text-lg font-semibold text-vybe-ink mb-1">No products found</p>
                <p className="text-sm text-stone-400">Try searching for "earbuds", "watch", or "charger"</p>
              </div>
            )}

            {results.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {results.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      navigate(`/product/${p.id}`);
                      onClose();
                    }}
                    className="text-left group"
                  >
                    <ProductArt product={p} className="aspect-square" />
                    <p className="text-[11px] uppercase tracking-wide text-stone-400 mt-2">{getCategoryName(p.category)}</p>
                    <p className="text-sm font-semibold text-vybe-ink group-hover:text-vybe-accent transition-colors line-clamp-1">{p.name}</p>
                    <p className="text-sm font-bold text-vybe-ink">₹{p.price.toLocaleString("en-IN")}</p>
                  </button>
                ))}
              </div>
            )}

            {results.length > 0 && (
              <button
                onClick={() => {
                  navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
                  onClose();
                }}
                className="mt-8 text-sm font-semibold text-vybe-accent hover:underline"
              >
                View all results for "{query.trim()}" →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
