import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES } from "../data/products";
import ProductCard from "../components/ProductCard";
import { ChevronRight } from "../components/Icons";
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

export default function Categories() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    async function loadProducts() {
      try {
        setLoading(true);
        const data = await api.getProducts();
        if (!alive) return;
        setProducts((data || []).map(normalizeProduct));
        setError("");
      } catch (err) {
        if (!alive) return;
        setError(err.message || "Unable to load categories.");
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadProducts();
    return () => { alive = false; };
  }, []);

  const categoryProducts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((cat) => [cat.slug, products.filter((p) => p.category === cat.slug).slice(0, 4)])),
    [products]
  );

  return (
    <div className="container-vybe py-10 md:py-14">
      <div className="mb-12 md:mb-16">
        <h1 className="store-title">Shop by category</h1>
      </div>

      {error && <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      {loading ? (
        <div className="py-16 text-center text-sm text-stone-500">Loading categories…</div>
      ) : (
        <div className="flex flex-col gap-16 md:gap-20">
          {CATEGORIES.map((cat, idx) => {
            const items = categoryProducts[cat.slug] || [];
            if (items.length === 0) return null;
            const isLast = idx === CATEGORIES.length - 1;
            return (
              <section key={cat.slug}>
              <div className="flex items-end justify-between mb-6 md:mb-8">
                <h2 className="text-xl md:text-2xl font-display font-bold text-vybe-ink tracking-tight uppercase">
                  {cat.name}
                </h2>
                <Link
                  to={`/shop?category=${cat.slug}`}
                  className="hidden sm:flex items-center gap-1 text-sm font-semibold text-vybe-ink hover:text-vybe-accent transition-colors shrink-0"
                >
                  View All {cat.name} <ChevronRight width={16} height={16} />
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-8">
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              <Link
                to={`/shop?category=${cat.slug}`}
                className="sm:hidden mt-6 flex items-center justify-center gap-1 w-full py-3 rounded-full border border-vybe-ink text-sm font-semibold text-vybe-ink"
              >
                View All {cat.name}
              </Link>

                {!isLast && <div className="mt-14 md:mt-16 border-b border-vybe-line" />}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
