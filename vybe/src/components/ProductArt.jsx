// Each WebP contains nine square studio shots in reading order.
const sheets = {
  sound: [
    ["ear-001", "Cloud White"], ["ear-002", "Jet Black"], ["ear-003", "Coral"],
    ["ear-004", "Black"], ["ear-005", "Volt Green"], ["hp-001", "Jet Black"],
    ["hp-002", "Slate Grey"], ["hp-003", "Navy"], ["hp-004", "Sky Blue"],
  ],
  time: [
    ["sw-001", "Silver"], ["sw-002", "Titanium"], ["sw-003", "Lavender"],
    ["sw-004", "Sky Blue"], ["ch-001", "White"], ["ch-002", "Black"],
    ["ch-003", "Black"], ["ch-004", "Black"], ["cb-001", "Black"],
  ],
  power: [
    ["cb-002", "White"], ["cb-003", "Black"], ["cb-004", "Grey"],
    ["pb-001", "White"], ["pb-002", "Black"], ["pb-003", "Mint"],
    ["pb-004", "Black"], ["sp-001", "Coral"], ["sp-002", "Black"],
  ],
  gear: [
    ["sp-003", "Sand"], ["sp-004", "Black"], ["ac-001", "Black"],
    ["ac-002", "Clear"], ["ac-003", "White"], ["ac-004", "Sand"],
    ["ac-005", "Black"], ["ac-006", "Rose Gold"], ["hp-001", "Cloud White"],
  ],
};

const shots = new Map();
for (const [sheet, entries] of Object.entries(sheets)) {
  entries.forEach(([id, color], i) => {
    const style = {
      backgroundImage: `url(/images/${sheet}.webp)`,
      backgroundPosition: `${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%`,
    };
    if (!shots.has(id)) shots.set(id, []);
    shots.get(id).push({ color, style });
  });
}

const categoryShots = {
  earphones: "ear-003", headphones: "hp-002", "smart-watches": "sw-002", chargers: "ch-001",
  cables: "cb-001", "power-banks": "pb-003", speakers: "sp-001", accessories: "ac-003",
};

export default function ProductArt({ product, color, caption = false, className = "" }) {
  const variants = shots.get(product.id);
  const match = variants?.find((item) => item.color === color);
  const photo = match ?? variants?.[0] ?? shots.get(categoryShots[product.category])?.[0];

  return (
    <>
      <div className={`studio ${className}`} role="img" aria-label={variants ? `${product.name} in ${photo.color}` : product.name}>
        {photo ? <div className="studio-photo" style={photo.style} /> : <span className="wordmark">VYBE</span>}
      </div>
      {caption && !match && photo && (
        <p className="mt-2 text-center text-xs text-stone-600">
          {variants ? `Shown in ${photo.color}` : "Category image"}
        </p>
      )}
    </>
  );
}
