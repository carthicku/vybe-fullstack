import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { getCategoryName } from "../data/products";
import { getReviewsForProduct } from "../data/reviews";
import ProductArt from "../components/ProductArt";
import ProductCard from "../components/ProductCard";
import { StarIcon, HeartIcon, MinusIcon, PlusIcon, ChevronRight } from "../components/Icons";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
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

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [color, setColor] = useState(null);
  const [qty, setQty] = useState(1);

  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  useEffect(() => {
    let alive = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const productData = await api.getProduct(id);
        if (!alive) return;

        if (!productData) throw new Error("Product not found");
        const normalized = normalizeProduct(productData);
        setProduct(normalized);
        setColor(normalized.colors?.[0] || null);
        setQty(1);

        const catalog = await api.getProducts();
        if (!alive) return;
        const relatedProducts = (catalog || [])
          .map(normalizeProduct)
          .filter((item) => item.category === normalized.category && item.id !== normalized.id)
          .slice(0, 4);
        setRelated(relatedProducts);
      } catch (err) {
        if (!alive) return;
        setError(err.message || "Product not found.");
        setProduct(null);
        setRelated([]);
      } finally {
        if (alive) setLoading(false);
      }
    }

    if (id) loadProduct();
    return () => { alive = false; };
  }, [id]);

  if (loading) {
    return <div className="container-vybe py-24 text-center text-sm text-stone-500">Loading product…</div>;
  }

  if (error || !product) {
    return (
      <div className="container-vybe py-24 text-center">
        <p className="text-xl font-semibold text-vybe-ink mb-2">{error || "Product not found"}</p>
        <Link to="/shop" className="text-sm font-semibold text-vybe-accent hover:underline">Back to shop</Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const reviews = getReviewsForProduct(product.id);

  const handleBuyNow = () => {
    addToCart(product, { color, qty });
    navigate("/checkout");
  };

  return (
    <div className="container-vybe py-8 md:py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-6 flex-wrap">
        <Link to="/" className="hover:text-vybe-ink">Home</Link>
        <ChevronRight width={12} height={12} />
        <Link to="/shop" className="hover:text-vybe-ink">Shop</Link>
        <ChevronRight width={12} height={12} />
        <Link to={`/shop?category=${product.category}`} className="hover:text-vybe-ink">{getCategoryName(product.category)}</Link>
        <ChevronRight width={12} height={12} />
        <span className="text-stone-600 line-clamp-1">{product.name}</span>
      </div>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <div>
          <ProductArt product={product} color={color} caption className="aspect-square" />
        </div>

        {/* RIGHT: Info */}
        <div className="flex flex-col">
          <span className="text-xs uppercase tracking-wider text-stone-500 font-medium">{getCategoryName(product.category)}</span>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-vybe-ink tracking-tight mt-1">{product.name}</h1>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex items-center gap-0.5 text-vybe-orange">
              {[1, 2, 3, 4, 5].map((n) => (
                <StarIcon key={n} filled={n <= Math.round(product.rating)} />
              ))}
            </div>
            <span className="text-sm font-semibold text-vybe-ink">{product.rating}</span>
            <span className="text-sm text-stone-500">({product.reviews} reviews)</span>
          </div>

          <div className="flex items-center gap-3 mt-5">
            <span className="text-3xl font-bold text-vybe-ink">₹{product.price.toLocaleString("en-IN")}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-lg text-stone-500 line-through">₹{product.originalPrice.toLocaleString("en-IN")}</span>
                <span className="text-sm font-semibold text-vybe-accent">{product.discount}% off</span>
              </>
            )}
          </div>

          <p className="text-sm md:text-[15px] text-stone-500 leading-relaxed mt-5 max-w-lg">{product.description}</p>

          {/* Color selector */}
          {product.colors?.length > 0 && (
            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-wide text-vybe-ink mb-3">Color: <span className="font-normal text-stone-500 normal-case">{color}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
                      color === c ? "border-vybe-ink bg-vybe-ink text-white" : "border-vybe-line text-stone-600 hover:border-vybe-ink"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Qty selector */}
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-vybe-ink mb-3">Quantity</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-vybe-line rounded-full">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center text-vybe-ink hover:text-vybe-accent">
                  <MinusIcon />
                </button>
                <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(10, q + 1))} className="w-10 h-10 flex items-center justify-center text-vybe-ink hover:text-vybe-accent">
                  <PlusIcon />
                </button>
              </div>
              <span className={`text-sm font-medium ${product.stock > 10 ? "text-emerald-600" : product.stock > 0 ? "text-amber-600" : "text-red-500"}`}>
                {product.stock > 10 ? "In Stock" : product.stock > 0 ? `Only ${product.stock} left` : "Out of Stock"}
              </span>
            </div>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <button
              onClick={() => addToCart(product, { color, qty })}
              className="flex-1 py-4 rounded-full border border-vybe-ink text-vybe-ink text-sm font-semibold tracking-wide uppercase hover:bg-vybe-ink hover:text-white transition-all duration-300 ease-smooth"
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 py-4 rounded-full bg-vybe-orange text-vybe-ink text-sm font-semibold tracking-wide uppercase hover:bg-vybe-ink hover:text-white transition-all duration-300 ease-smooth"
            >
              Buy Now
            </button>
            <button
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
              className={`w-14 h-14 sm:w-auto sm:px-4 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                wishlisted ? "border-vybe-accent text-vybe-accent" : "border-vybe-line text-vybe-ink hover:border-vybe-accent hover:text-vybe-accent"
              }`}
            >
              <HeartIcon filled={wishlisted} />
            </button>
          </div>
        </div>
      </div>

      {/* PRODUCT DETAILS / SPECS */}
      <div className="mt-20 md:mt-28 grid md:grid-cols-[200px_1fr] gap-8">
        <h2 className="text-xl font-display font-bold text-vybe-ink tracking-tight">PRODUCT DETAILS</h2>
        <div className="max-w-2xl">
          <div className="divide-y divide-vybe-line border-t border-b border-vybe-line">
            {Object.entries(product.specifications).map(([k, v]) => (
              <div key={k} className="flex justify-between py-3.5 text-sm">
                <span className="text-stone-500">{k}</span>
                <span className="text-vybe-ink font-medium text-right">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CUSTOMER REVIEWS */}
      <div className="mt-20 md:mt-28 grid md:grid-cols-[200px_1fr] gap-8">
        <h2 className="text-xl font-display font-bold text-vybe-ink tracking-tight">CUSTOMER REVIEWS</h2>
        <div className="max-w-2xl flex flex-col divide-y divide-vybe-line">
          {reviews.map((r) => (
            <div key={r.id} className="py-5 first:pt-0">
              <div className="flex items-center gap-0.5 text-vybe-orange mb-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <StarIcon key={n} filled={n <= r.rating} />
                ))}
              </div>
              <p className="text-sm font-semibold text-vybe-ink">{r.title}</p>
              <p className="text-sm text-stone-500 mt-1 leading-relaxed">{r.body}</p>
              <p className="text-xs text-stone-500 mt-2">{r.name} · {r.date}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RELATED */}
      {related.length > 0 && (
        <div className="mt-20 md:mt-28">
          <h2 className="text-xl md:text-2xl font-display font-bold text-vybe-ink tracking-tight mb-8">YOU MAY ALSO LIKE</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-8">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
