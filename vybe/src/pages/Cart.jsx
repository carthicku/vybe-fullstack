import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ProductArt from "../components/ProductArt";
import { MinusIcon, PlusIcon, TrashIcon, ArrowLeft } from "../components/Icons";

export default function Cart() {
  const { items, updateQty, removeFromCart, subtotal, discount, deliveryFee, total, freeDeliveryThreshold } = useCart();

  if (items.length === 0) {
    return (
      <div className="container-vybe py-24 text-center">
        <div className="w-20 h-20 rounded-full bg-vybe-accent-light flex items-center justify-center mx-auto mb-6">
          <span className="text-3xl">🛍</span>
        </div>
        <p className="text-xl font-semibold text-vybe-ink mb-2">Your cart is empty</p>
        <p className="text-sm text-stone-500 mb-8">Looks like you haven't added anything yet.</p>
        <Link to="/shop" className="inline-block px-7 py-3.5 rounded-full bg-vybe-ink text-white text-sm font-semibold uppercase tracking-wide hover:bg-vybe-accent transition-colors">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const amountToFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);

  return (
    <div className="container-vybe py-10 md:py-14">
      <p className="text-xs font-semibold tracking-[0.15em] text-vybe-accent uppercase">Your Bag</p>
      <h1 className="text-3xl md:text-4xl font-display font-bold text-vybe-ink tracking-tight">CART</h1>

      <div className="grid lg:grid-cols-[1fr_360px] gap-10 mt-8">
        <div className="flex flex-col gap-5">
          {items.map((it) => (
            <div key={it.key} className="flex gap-4 bg-white border border-vybe-line rounded-2xl p-4">
              <Link to={`/product/${it.product.id}`} className="shrink-0">
                <ProductArt product={it.product} color={it.color} className="w-24 h-24 sm:w-28 sm:h-28" />
              </Link>
              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div>
                  <Link to={`/product/${it.product.id}`} className="text-sm font-semibold text-vybe-ink hover:text-vybe-accent transition-colors line-clamp-1">
                    {it.product.name}
                  </Link>
                  {it.color && <p className="text-xs text-stone-400 mt-0.5">Color: {it.color}</p>}
                  <p className="text-sm font-bold text-vybe-ink mt-1">₹{it.product.price.toLocaleString("en-IN")}</p>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center border border-vybe-line rounded-full">
                    <button onClick={() => updateQty(it.key, it.qty - 1)} className="w-8 h-8 flex items-center justify-center text-vybe-ink hover:text-vybe-accent">
                      <MinusIcon width={14} height={14} />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">{it.qty}</span>
                    <button onClick={() => updateQty(it.key, it.qty + 1)} className="w-8 h-8 flex items-center justify-center text-vybe-ink hover:text-vybe-accent">
                      <PlusIcon width={14} height={14} />
                    </button>
                  </div>
                  <button onClick={() => removeFromCart(it.key)} aria-label="Remove item" className="text-stone-300 hover:text-red-500 transition-colors">
                    <TrashIcon />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-semibold text-vybe-ink hover:text-vybe-accent transition-colors mt-2">
            <ArrowLeft width={16} height={16} /> Continue Shopping
          </Link>
        </div>

        {/* Order summary */}
        <div className="bg-white border border-vybe-line rounded-2xl p-6 h-fit sticky top-24">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-vybe-ink mb-5">Order Summary</h2>

          {amountToFreeDelivery > 0 ? (
            <p className="text-xs text-stone-500 bg-vybe-paper rounded-lg px-3 py-2.5 mb-5">
              Add ₹{amountToFreeDelivery.toLocaleString("en-IN")} more for free delivery
            </p>
          ) : (
            <p className="text-xs text-emerald-600 bg-emerald-50 rounded-lg px-3 py-2.5 mb-5">
              You've unlocked free delivery 🎉
            </p>
          )}

          <div className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-500">Subtotal</span>
              <span className="font-medium text-vybe-ink">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <span className="text-stone-500">Discount</span>
                <span className="font-medium text-emerald-600">−₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-stone-500">Delivery</span>
              <span className="font-medium text-vybe-ink">{deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}</span>
            </div>
          </div>

          <div className="flex justify-between items-center mt-5 pt-5 border-t border-vybe-line">
            <span className="text-sm font-semibold text-vybe-ink">Total</span>
            <span className="text-xl font-bold text-vybe-ink">₹{total.toLocaleString("en-IN")}</span>
          </div>

          <Link
            to="/checkout"
            className="block text-center mt-6 py-4 rounded-full bg-vybe-accent text-white text-sm font-semibold tracking-wide uppercase hover:bg-vybe-accent-dark transition-all duration-300 ease-smooth"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
