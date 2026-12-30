// Deterministic sample reviews generated per product so every product
// detail page has believable customer feedback without a backend.

const REVIEW_TEMPLATES = [
  { name: "Aarav S.", rating: 5, title: "Exceeded expectations", body: "Build quality feels premium and it works flawlessly with my phone. Battery life is exactly as advertised." },
  { name: "Priya M.", rating: 4, title: "Great value for money", body: "Does everything I need. Only wish the box included a slightly longer cable, but no complaints otherwise." },
  { name: "Rohan K.", rating: 5, title: "My go-to recommendation now", body: "Bought this after my old one broke and honestly this is a big upgrade. Setup took two minutes." },
  { name: "Sneha R.", rating: 4, title: "Solid everyday pick", body: "Looks a lot more premium than the price suggests. Delivery was quick too." },
  { name: "Vikram T.", rating: 3, title: "Good but not perfect", body: "Works well overall, though I noticed slight lag when switching between devices. Still usable daily." },
  { name: "Ananya D.", rating: 5, title: "Worth every rupee", body: "Comfortable, well packaged, and the colour matches the photos exactly. Very happy with this purchase." },
];

export function getReviewsForProduct(productId) {
  // Rotate through templates using the product id for a stable, varied set.
  const seed = productId.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const count = 3 + (seed % 3);
  const reviews = [];
  for (let i = 0; i < count; i++) {
    const t = REVIEW_TEMPLATES[(seed + i) % REVIEW_TEMPLATES.length];
    reviews.push({ ...t, id: `${productId}-rev-${i}`, date: `2026-0${(i % 6) + 2}-${10 + i}` });
  }
  return reviews;
}
