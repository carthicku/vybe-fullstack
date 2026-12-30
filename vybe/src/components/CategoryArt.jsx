import ProductArt from "./ProductArt";

export default function CategoryArt({ category }) {
  return <ProductArt product={{ category: category.slug, name: category.name }} className="aspect-square" />;
}
