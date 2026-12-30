import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";
import { ArrowLeft } from "../components/Icons";

export default function Wishlist() {
  const { products } = useWishlist();

  return (
    <div className="container-vybe py-10 md:py-14">
      <Link to="/account" className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-vybe-ink mb-6">
        <ArrowLeft width={16} height={16} /> Back to Account
      </Link>

      <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase">Saved For Later</p>
      <h1 className="text-3xl md:text-4xl font-display font-bold text-vybe-ink tracking-tight">WISHLIST</h1>

      {products.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg font-semibold text-vybe-ink mb-2">Your wishlist is empty</p>
          <p className="text-sm text-stone-500 mb-6">Tap the heart icon on any product to save it here.</p>
          <Link to="/shop" className="text-sm font-semibold text-vybe-accent hover:underline">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-8 mt-8">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
