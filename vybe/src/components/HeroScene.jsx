import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "./Icons";

const slides = [
  {
    id: "hp-001", image: "wave", name: "VYBE Wave Over-Ear", category: "headphones",
    alt: "Black Wave headphones in the evening light",
    title: ["Feel every", "beat"], detail: "Studio-tuned sound. 40 hours of playback.",
  },
  {
    id: "ear-001", image: "air", name: "VYBE Air 01", category: "earphones",
    alt: "White Air 01 wireless earbud worn outdoors",
    title: ["Travel", "light"], detail: "4.2 grams per earbud. 30 hours with the case.",
  },
  {
    id: "sw-001", image: "watch", name: "VYBE Watch S1", category: "smart-watches",
    alt: "Silver Watch S1 on a runner’s wrist",
    title: ["Find your", "pace"], detail: "Always-on AMOLED display. 7-day battery life.",
  },
];

export default function HeroScene({ products }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const product = products.find((item) => item.id === slide.id);

  return (
    <section className="campaign" aria-label="Featured products" aria-roledescription="carousel">
      <img key={slide.image} src={`/images/${slide.image}.webp`} alt={slide.alt}
        className="campaign-photo" fetchPriority="high" />
      <div className="container-vybe relative h-full flex flex-col">
        <div className="campaign-copy" aria-live="polite" aria-atomic="true">
          <p className="flex items-center gap-3 uppercase text-[11px] md:text-xs tracking-[.15em] font-semibold">
            <svg width="31" height="20" viewBox="0 0 31 20" fill="none" aria-hidden="true" className="text-vybe-orange">
              <path d="M2 8v4m4-7v10m4-13v16m4-12v8m4-10v12m4-15v18m4-13v8m4-6v4" stroke="currentColor" strokeWidth="2" />
            </svg>
            {product?.name || slide.name}
          </p>
          <h1>{slide.title[0]}<br />{slide.title[1]}<span className="text-vybe-orange">.</span></h1>
          <p className="text-sm md:text-base lg:text-lg text-white/85 tracking-[-.015em]">{slide.detail}</p>
          <div className="flex items-center gap-5 mt-6 lg:mt-8">
            <Link to={product ? `/product/${product.id}` : `/shop?category=${slide.category}`}
              className="inline-flex items-center gap-6 bg-vybe-orange text-vybe-ink rounded-full px-6 py-3.5 text-sm font-bold hover:bg-white transition-colors">
              Shop now <ArrowLeft className="rotate-180" strokeWidth={2.2} width={20} height={20} />
            </Link>
            {product && <span className="text-lg font-semibold tracking-tight">₹{product.price.toLocaleString("en-IN")}</span>}
          </div>
        </div>
        <div className="flex items-center justify-between pb-4 md:pb-6">
          <div className="flex gap-1.5">
            {slides.map((item, i) => (
              <button key={item.id} onClick={() => setIndex(i)} aria-label={`Show ${item.name}`} aria-pressed={index === i}
                className="py-4 w-9 sm:w-12 group">
                <span className={`block h-[3px] rounded-full transition-colors ${index === i ? "bg-vybe-orange" : "bg-white/40 group-hover:bg-white"}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2.5">
            {[-1, 1].map((step) => (
              <button key={step} aria-label={step < 0 ? "Previous product" : "Next product"}
                className="size-10 md:size-11 grid place-items-center rounded-full border border-white/70 bg-black/20 text-white hover:text-vybe-ink hover:bg-white transition-colors"
                onClick={() => setIndex((index + step + slides.length) % slides.length)}>
                <ArrowLeft className={step > 0 ? "rotate-180" : ""} width={21} height={21} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
