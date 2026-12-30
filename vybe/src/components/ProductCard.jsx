import { Link } from "react-router-dom";
import ProductArt from "./ProductArt";
import { HeartIcon, StarIcon, BagIcon } from "./Icons";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="product-card relative group flex flex-col">
      <Link to={`/product/${product.id}`}>
        <div className="relative">
          <ProductArt product={product} className="aspect-square" />
          {product.discount > 0 && (
            <span className="product-sale absolute top-2 left-2 md:top-4 md:left-4 bg-vybe-ink text-white text-[10px] md:text-[11px] font-semibold tracking-wide px-2 py-1 rounded">
              {product.discount}% OFF
            </span>
          )}
        </div>
        <div className="product-meta flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mt-3">
          <h3 className="text-sm md:text-base font-semibold tracking-tight">{product.name}</h3>
          <div className="inline-flex items-center gap-1 text-xs font-medium">
            <StarIcon filled className="text-vybe-orange" /> {product.rating}
            <span className="text-stone-500">({product.reviews})</span>
          </div>
        </div>
        <div className="flex items-center flex-wrap gap-2 mt-1.5 mb-3">
          <span className="font-semibold">₹{product.price.toLocaleString("en-IN")}</span>
          {product.originalPrice > product.price && (
            <del className="text-sm text-stone-500">₹{product.originalPrice.toLocaleString("en-IN")}</del>
          )}
          {product.isNew && <span className="text-[10px] font-bold tracking-wider text-vybe-accent">NEW</span>}
        </div>
      </Link>
      <button type="button" onClick={() => toggleWishlist(product)} aria-pressed={wishlisted}
        aria-label={`Toggle wishlist for ${product.name}`}
        className="product-save absolute top-1 right-1 md:top-2.5 md:right-2.5 size-10 rounded-full grid place-items-center hover:bg-white hover:text-vybe-accent aria-pressed:text-vybe-accent transition-colors">
        <HeartIcon filled={wishlisted} width={19} height={19} />
      </button>
      <button type="button" onClick={() => addToCart(product)}
        className="mt-auto flex items-center justify-center gap-2 w-full py-2.5 rounded-full border border-stone-300 text-sm font-medium hover:bg-vybe-ink hover:text-white transition-colors">
        <BagIcon width={16} height={16} /> Add to cart
      </button>
    </article>
  );
}
