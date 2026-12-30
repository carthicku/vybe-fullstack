import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HeroScene from "../components/HeroScene";
import ProductCard from "../components/ProductCard";
import CategoryArt from "../components/CategoryArt";
import { CATEGORIES } from "../data/products";
import { TruckIcon, ShieldIcon, BadgeIcon, RefreshIcon, ArrowLeft } from "../components/Icons";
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

export default function Home() {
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
        setError(err.message || "Unable to load products.");
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadProducts();
    return () => { alive = false; };
  }, []);

  const arrivals = selectProducts(products.filter((p) => p.isNew), ["ear-001", "sw-001", "hp-001", "sp-003"]);
  const trending = selectProducts(
    products.filter((p) => p.trending && !arrivals.includes(p)),
    ["sp-001", "pb-004", "ear-002", "ac-001"]
  );

  return (
    <>
      <HeroScene products={products} />
      <div className="container-vybe">
        {error && <p className="mt-8 text-sm text-red-700" role="alert">{error}</p>}
        <ProductRow title="New arrivals" filter="new" items={arrivals} loading={loading} />
        <section className="mt-14 md:mt-20">
          <h2 className="store-title mb-6">Shop by category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-x-4 gap-y-6">
            {CATEGORIES.map((category) => (
              <Link key={category.slug} to={`/shop?category=${category.slug}`}
                className="group text-sm font-semibold text-center hover:text-vybe-accent">
                <CategoryArt category={category} />
                <span className="block mt-2">{category.name}</span>
              </Link>
            ))}
          </div>
        </section>
        <ProductRow title="Trending now" filter="trending" items={trending} loading={loading} />
        <div className="mt-16 md:mt-24 pt-12 border-t border-vybe-line grid grid-cols-2 md:grid-cols-4 gap-6">
          <Service icon={<TruckIcon />} title="Fast delivery" desc="Across India in 2–5 days." />
          <Service icon={<ShieldIcon />} title="Secure payments" desc="Encrypted checkout." />
          <Service icon={<BadgeIcon />} title="Quality tested" desc="Tested for everyday wear." />
          <Service icon={<RefreshIcon />} title="Easy returns" desc="7 days to return your order." />
        </div>
      </div>
    </>
  );
}

// Lead with a mix of categories and fill gaps from the current catalog.
function selectProducts(items, featuredIds) {
  const featured = featuredIds.map((id) => items.find((p) => p.id === id)).filter(Boolean);
  return [...new Set([...featured, ...items])].slice(0, 4);
}

function ProductRow({ title, filter, items, loading }) {
  if (!loading && !items.length) return null;

  return (
    <section className="mt-9 md:mt-12">
      <div className="flex items-center justify-between mb-5 md:mb-6">
        <h2 className="store-title">{title}</h2>
        <Link to={`/shop?filter=${filter}`} aria-label={`View all ${title.toLowerCase()}`}
          className="flex items-center gap-2 font-semibold text-sm hover:text-vybe-accent">
          View all <ArrowLeft className="rotate-180" strokeWidth={2} />
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 md:gap-x-5 gap-y-9" aria-busy={loading}>
        {loading
          ? [0, 1, 2, 3].map((i) => <div key={i} className="aspect-square bg-stone-200 rounded-xl" />)
          : items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

function Service({ icon, title, desc }) {
  return (
    <div className="flex flex-col lg:flex-row gap-3">
      <div className="text-vybe-accent">{icon}</div>
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-xs md:text-sm text-stone-600 mt-1">{desc}</p>
      </div>
    </div>
  );
}
