import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { CATEGORIES } from "../data/products";
import ProductCard from "../components/ProductCard";
import { FilterIcon, CloseIcon, ChevronDown } from "../components/Icons";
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

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Best Rated" },
];

const PRICE_BANDS = [
  { value: "all", label: "All Prices" },
  { value: "0-500", label: "Under ₹500" },
  { value: "500-1500", label: "₹500 – ₹1,500" },
  { value: "1500-3000", label: "₹1,500 – ₹3,000" },
  { value: "3000-99999", label: "Above ₹3,000" },
];

const RATING_OPTIONS = [
  { value: "all", label: "All Ratings" },
  { value: "4.5", label: "4.5 & up" },
  { value: "4", label: "4.0 & up" },
  { value: "3.5", label: "3.5 & up" },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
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

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "all";
  const price = searchParams.get("price") || "all";
  const rating = searchParams.get("rating") || "all";
  const sort = searchParams.get("sort") || "featured";
  const filterFlag = searchParams.get("filter") || "";

  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => setSearchInput(search), [search]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === "all" || value === "") next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    let list = [...products];

    if (filterFlag === "new") list = list.filter((p) => p.isNew);
    if (filterFlag === "trending") list = list.filter((p) => p.trending);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (category !== "all") list = list.filter((p) => p.category === category);

    if (price !== "all") {
      const [min, max] = price.split("-").map(Number);
      list = list.filter((p) => p.price >= min && p.price <= max);
    }

    if (rating !== "all") {
      list = list.filter((p) => p.rating >= Number(rating));
    }

    switch (sort) {
      case "newest":
        list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return list;
  }, [products, search, category, price, rating, sort, filterFlag]);

  const activeFilterCount = [category !== "all", price !== "all", rating !== "all"].filter(Boolean).length;

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="container-vybe py-10 md:py-14">
      {error && <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
      <div className="flex flex-col gap-1 mb-8">
        <h1 className="store-title">
          {filterFlag === "new" ? "New arrivals" : filterFlag === "trending" ? "Trending now" : CATEGORIES.find((c) => c.slug === category)?.name || "All products"}
        </h1>
        <p className="text-sm text-stone-500 mt-1">{filtered.length} products</p>
      </div>

      {/* Search + Sort bar */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam("search", searchInput);
          }}
          className="flex-1 max-w-md"
        >
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onBlur={() => updateParam("search", searchInput)}
            type="text"
            placeholder="Search products..."
            className="w-full border border-vybe-line rounded-full px-5 py-3 text-sm outline-none focus:border-vybe-accent transition-colors"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={() => setFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 border border-vybe-line rounded-full px-4 py-2.5 text-sm font-medium"
          >
            <FilterIcon width={16} height={16} />
            Filters
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-vybe-accent text-white text-[10px] flex items-center justify-center">{activeFilterCount}</span>
            )}
          </button>

          <div className="relative">
            <select
              value={sort}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="appearance-none border border-vybe-line rounded-full pl-3 pr-8 py-2.5 text-xs sm:text-sm font-medium outline-none focus:border-vybe-accent transition-colors cursor-pointer bg-white"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>Sort: {o.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400" />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[240px_1fr] gap-10">
        {/* Desktop filters */}
        <aside className="hidden lg:block">
          <FilterPanel
            category={category} price={price} rating={rating}
            updateParam={updateParam} activeFilterCount={activeFilterCount}
            clearAllFilters={clearAllFilters}
          />
        </aside>

        {/* Mobile filters drawer */}
        {filtersOpen && (
          <div className="fixed inset-0 z-[95] lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setFiltersOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-[82%] max-w-sm bg-white shadow-card-hover overflow-y-auto animate-slideInRight" style={{ animationName: "slideDown" }}>
              <div className="flex items-center justify-between p-5 border-b border-vybe-line sticky top-0 bg-white">
                <h3 className="font-semibold text-vybe-ink">Filters</h3>
                <button onClick={() => setFiltersOpen(false)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-vybe-paper">
                  <CloseIcon />
                </button>
              </div>
              <div className="p-5">
                <FilterPanel
                  category={category} price={price} rating={rating}
                  updateParam={updateParam} activeFilterCount={activeFilterCount}
                  clearAllFilters={clearAllFilters}
                />
                <button
                  onClick={() => setFiltersOpen(false)}
                  className="mt-6 w-full py-3 rounded-full bg-vybe-ink text-white text-sm font-semibold"
                >
                  Show {filtered.length} Results
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Product grid */}
        <div>
          {loading ? (
            <div className="py-24 text-center text-sm text-stone-500">Loading products…</div>
          ) : filtered.length === 0 ? (
            <div className="py-24 text-center">
              <p className="text-xl font-semibold text-vybe-ink mb-2">No products found</p>
              <p className="text-sm text-stone-500 mb-6">Try adjusting your filters or search term.</p>
              <button onClick={clearAllFilters} className="text-sm font-semibold text-vybe-accent hover:underline">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-10 md:gap-x-8 md:gap-y-12">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterPanel({ category, price, rating, updateParam, activeFilterCount, clearAllFilters }) {
  return (
    <div className="flex flex-col gap-8">
      {activeFilterCount > 0 && (
        <button onClick={clearAllFilters} className="text-xs font-semibold text-vybe-accent hover:underline self-start">
          Clear all filters
        </button>
      )}

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-vybe-ink mb-3">Category</h4>
        <div className="flex flex-col gap-2">
          <FilterRadio name="category" value="all" checked={category === "all"} onChange={() => updateParam("category", "all")} label="All Categories" />
          {CATEGORIES.map((c) => (
            <FilterRadio
              key={c.slug}
              name="category"
              value={c.slug}
              checked={category === c.slug}
              onChange={() => updateParam("category", c.slug)}
              label={c.name}
            />
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-vybe-ink mb-3">Price</h4>
        <div className="flex flex-col gap-2">
          {PRICE_BANDS.map((b) => (
            <FilterRadio key={b.value} name="price" value={b.value} checked={price === b.value} onChange={() => updateParam("price", b.value)} label={b.label} />
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-vybe-ink mb-3">Rating</h4>
        <div className="flex flex-col gap-2">
          {RATING_OPTIONS.map((r) => (
            <FilterRadio key={r.value} name="rating" value={r.value} checked={rating === r.value} onChange={() => updateParam("rating", r.value)} label={r.label} />
          ))}
        </div>
      </div>
    </div>
  );
}

function FilterRadio({ name, value, checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <span
        className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
          checked ? "border-vybe-accent" : "border-stone-300 group-hover:border-stone-400"
        }`}
      >
        {checked && <span className="w-2 h-2 rounded-full bg-vybe-accent" />}
      </span>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="hidden" />
      <span className={`text-sm ${checked ? "text-vybe-ink font-medium" : "text-stone-600"}`}>{label}</span>
    </label>
  );
}
