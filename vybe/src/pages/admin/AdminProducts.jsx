import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../api/adminApi";
import { PlusIcon, PencilIcon, TrashIcon, StarIcon } from "../../components/Icons";

const EMPTY_FORM = {
  id: "",
  name: "",
  category: "earphones",
  price: "",
  original_price: "",
  discount: "0",
  rating: "0",
  reviews: "0",
  description: "",
  colors: "",
  specifications: "{}",
  stock: "0",
  featured: false,
  is_new: false,
  trending: false,
  theme: "violet",
};

const PRODUCT_THEMES = ["violet", "onyx", "mint", "sand", "sky", "rose", "slate", "amber"];

function normalizeProduct(product) {
  return {
    ...product,
    originalPrice: product.originalPrice ?? product.original_price,
    isNew: product.isNew ?? product.is_new,
    image: product.image || "",
    colors: Array.isArray(product.colors) ? product.colors : typeof product.colors === "string" ? product.colors.split(",").map((c) => c.trim()).filter(Boolean) : [],
    specifications: typeof product.specifications === "object" ? product.specifications : {},
  };
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getProducts();
      setProducts((data || []).map(normalizeProduct));
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const stats = useMemo(() => {
    const inStock = products.filter((p) => p.stock > 0).length;
    const lowStock = products.filter((p) => p.stock <= 5).length;
    const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
    return { inStock, lowStock, totalValue };
  }, [products]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      id: product.id,
      name: product.name,
      category: product.category,
      price: String(product.price),
      original_price: String(product.originalPrice ?? product.original_price ?? product.price),
      discount: String(product.discount ?? 0),
      rating: String(product.rating ?? 0),
      reviews: String(product.reviews ?? 0),
      description: product.description || "",
      colors: Array.isArray(product.colors) ? product.colors.join(", ") : "",
      specifications: JSON.stringify(product.specifications || {}, null, 2),
      stock: String(product.stock ?? 0),
      featured: Boolean(product.featured),
      is_new: Boolean(product.isNew ?? product.is_new),
      trending: Boolean(product.trending),
      theme: product.theme || "violet",
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        id: form.id || undefined,
        name: form.name.trim(),
        category: form.category.trim(),
        price: Number(form.price),
        original_price: Number(form.original_price),
        discount: Number(form.discount || 0),
        rating: Number(form.rating || 0),
        reviews: Number(form.reviews || 0),
        description: form.description || "",
        colors: form.colors ? form.colors.split(",").map((c) => c.trim()).filter(Boolean) : [],
        specifications: JSON.parse(form.specifications || "{}"),
        stock: Number(form.stock || 0),
        featured: Boolean(form.featured),
        is_new: Boolean(form.is_new),
        trending: Boolean(form.trending),
        theme: form.theme || "violet",
      };

      if (!payload.name || !payload.category || !payload.price || !payload.original_price) {
        throw new Error("Name, category, price and original price are required.");
      }

      if (editingId) {
        await adminApi.updateProduct(editingId, payload);
      } else {
        await adminApi.createProduct(payload);
      }

      setShowForm(false);
      setForm(EMPTY_FORM);
      await fetchProducts();
    } catch (err) {
      setError(err.message || "Could not save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await adminApi.deleteProduct(productId);
      await fetchProducts();
    } catch (err) {
      setError(err.message || "Could not delete product");
    }
  };

  const handleStockQuickUpdate = async (productId, stock) => {
    try {
      await adminApi.updateStock(productId, Number(stock));
      await fetchProducts();
    } catch (err) {
      setError(err.message || "Could not update stock");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-vybe-ink">Products</h1>
          <p className="text-sm text-stone-500">Manage catalog inventory and product details.</p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-vybe-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-vybe-accent"
        >
          <PlusIcon className="" />
          Add Product
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-vybe-line bg-white p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">Products</p>
          <p className="mt-3 text-3xl font-display font-bold text-vybe-ink">{products.length}</p>
        </div>
        <div className="rounded-3xl border border-vybe-line bg-white p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">In Stock</p>
          <p className="mt-3 text-3xl font-display font-bold text-vybe-ink">{stats.inStock}</p>
        </div>
        <div className="rounded-3xl border border-vybe-line bg-white p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">Low Stock</p>
          <p className="mt-3 text-3xl font-display font-bold text-vybe-ink">{stats.lowStock}</p>
        </div>
      </div>

      {error && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      {loading ? (
        <div className="rounded-3xl border border-vybe-line bg-white p-8 text-center text-sm text-stone-500">Loading products…</div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-vybe-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                <tr>
                  <th className="px-4 py-4">Product</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Price</th>
                  <th className="px-4 py-4">Stock</th>
                  <th className="px-4 py-4">Rating</th>
                  <th className="px-4 py-4">Flags</th>
                  <th className="px-4 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-t border-vybe-line align-top">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-stone-100 text-xs font-semibold text-stone-500">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                          ) : (
                            product.name.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-vybe-ink">{product.name}</p>
                          <p className="text-xs text-stone-500">{product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-stone-600">{product.category}</td>
                    <td className="px-4 py-4 text-sm">
                      <div className="font-semibold text-vybe-ink">₹{Number(product.price).toLocaleString("en-IN")}</div>
                      <div className="text-xs text-stone-500 line-through">₹{Number(product.originalPrice || product.original_price || product.price).toLocaleString("en-IN")}</div>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          value={product.stock}
                          onChange={(e) => handleStockQuickUpdate(product.id, e.target.value)}
                          className="w-20 rounded-xl border border-vybe-line px-2 py-1.5 text-sm outline-none focus:border-vybe-accent"
                        />
                        {product.stock <= 5 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-700">Low</span>}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-vybe-ink">
                        <StarIcon filled className="text-amber-500" />
                        {Number(product.rating || 0).toFixed(1)}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <div className="flex flex-wrap gap-1.5">
                        {product.featured && <span className="rounded-full bg-vybe-accent-light px-2 py-0.5 text-[10px] font-semibold uppercase text-vybe-accent">Featured</span>}
                        {product.isNew && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700">New</span>}
                        {product.trending && <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-sky-700">Trend</span>}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => openEditModal(product)} className="rounded-full border border-vybe-line bg-white p-2 text-stone-600 transition hover:border-vybe-accent hover:text-vybe-accent">
                          <PencilIcon className="" />
                        </button>
                        <button type="button" onClick={() => handleDelete(product.id)} className="rounded-full border border-red-200 bg-red-50 p-2 text-red-600 transition hover:bg-red-100">
                          <TrashIcon className="" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-[30px] bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">Product</p>
                <h2 className="font-display text-2xl font-bold text-vybe-ink">{editingId ? "Edit product" : "Add product"}</h2>
              </div>
              <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-vybe-line px-3 py-1.5 text-sm text-stone-600">Close</button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-2 md:col-span-1">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Name</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" required />
              </label>

              <label className="flex flex-col gap-2 md:col-span-1">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Category</span>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" required />
              </label>

              <label className="flex flex-col gap-2 md:col-span-1">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Price</span>
                <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" required />
              </label>

              <label className="flex flex-col gap-2 md:col-span-1">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Original Price</span>
                <input type="number" min="0" value={form.original_price} onChange={(e) => setForm({ ...form, original_price: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" required />
              </label>

              <label className="flex flex-col gap-2 md:col-span-1">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Stock</span>
                <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" />
              </label>

              <label className="flex flex-col gap-2 md:col-span-1">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Discount</span>
                <input type="number" min="0" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" />
              </label>

              <label className="flex flex-col gap-2 md:col-span-1">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Rating</span>
                <input type="number" min="0" step="0.1" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" />
              </label>

              <label className="flex flex-col gap-2 md:col-span-1">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Reviews</span>
                <input type="number" min="0" value={form.reviews} onChange={(e) => setForm({ ...form, reviews: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" />
              </label>

              <label className="flex flex-col gap-2 md:col-span-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Image URL</span>
                <input value={form.image || ""} onChange={(e) => setForm({ ...form, image: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" placeholder="https://..." />
              </label>

              <label className="flex flex-col gap-2 md:col-span-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Description</span>
                <textarea rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" />
              </label>

              <label className="flex flex-col gap-2 md:col-span-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Colors (comma-separated)</span>
                <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent" />
              </label>

              <label className="flex flex-col gap-2 md:col-span-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Specifications (JSON)</span>
                <textarea rows="5" value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 font-mono text-sm outline-none focus:border-vybe-accent" />
              </label>

              <label className="flex flex-col gap-2 md:col-span-1">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Theme</span>
                <select value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} className="rounded-2xl border border-vybe-line px-3 py-2.5 outline-none focus:border-vybe-accent">
                  {PRODUCT_THEMES.map((theme) => (
                    <option key={theme} value={theme}>{theme}</option>
                  ))}
                </select>
              </label>

              <div className="md:col-span-2 flex flex-wrap gap-4 pt-2">
                <label className="inline-flex items-center gap-2 rounded-full border border-vybe-line px-3 py-2 text-sm">
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 rounded-full border border-vybe-line px-3 py-2 text-sm">
                  <input type="checkbox" checked={form.is_new} onChange={(e) => setForm({ ...form, is_new: e.target.checked })} />
                  New
                </label>
                <label className="inline-flex items-center gap-2 rounded-full border border-vybe-line px-3 py-2 text-sm">
                  <input type="checkbox" checked={form.trending} onChange={(e) => setForm({ ...form, trending: e.target.checked })} />
                  Trending
                </label>
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-vybe-line px-4 py-2.5 text-sm font-semibold text-stone-600">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-full bg-vybe-ink px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                  {saving ? "Saving..." : editingId ? "Save changes" : "Create product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
