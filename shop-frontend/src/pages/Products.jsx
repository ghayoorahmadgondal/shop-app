import { useEffect, useState } from "react";
import { api, asList } from "../api.js";
import { useApp } from "../context/AppContext.jsx";

const emptyForm = { name: "", description: "", emoji: "", price: "", stock: "", category_id: "" };

export default function Products() {
  const { addToCart } = useApp();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showManage, setShowManage] = useState(false);

  const [newCategory, setNewCategory] = useState("");
  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    try {
      setError("");
      const [p, c] = await Promise.all([
        api.get("/products"),
        api.get("/categories").catch(() => []),
      ]);
      setProducts(asList(p));
      setCategories(asList(c));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = products
    .filter((p) => {
      const text = `${p.name || ""} ${p.description || ""}`.toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "" || String(p.category_id) === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "low") return Number(a.price) - Number(b.price);
      if (sort === "high") return Number(b.price) - Number(a.price);
      if (sort === "name") return (a.name || "").localeCompare(b.name || "");
      return b.id - a.id; // newest first
    });

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post("/categories", { name: newCategory });
      setNewCategory("");
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post("/products", {
        name: form.name,
        description: form.description || null,
        emoji: form.emoji || null,
        price: Number(form.price),
        stock: Number(form.stock || 0),
        category_id: form.category_id ? Number(form.category_id) : null,
      });
      setForm(emptyForm);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await api.del(`/products/${id}`);
      loadData();
    } catch (err) {
      alert("Could not delete (it may be part of an order): " + err.message);
    }
  };

  return (
    <section>
      <div className="page-head">
        <h1>Products</h1>
        <button className="btn btn-outline" onClick={() => setShowManage(!showManage)}>
          {showManage ? "Close manage panel" : "Manage"}
        </button>
      </div>

      {showManage && (
        <div className="panel">
          <form onSubmit={handleAddCategory} className="form-row">
            <input
              placeholder="New category name"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              required
            />
            <button className="btn">Add category</button>
          </form>

          <form onSubmit={handleAddProduct} className="form-grid">
            <input
              placeholder="Product name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <input
              placeholder="Emoji (e.g. 🎧)"
              value={form.emoji}
              maxLength={4}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
            <input
              type="number"
              min="0"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            >
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button className="btn">Add product</button>
          </form>
        </div>
      )}

      <div className="filters">
        <input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">Could not load products: {error}</p>}
      {!loading && !error && (
        <p className="muted result-count">
          Showing {filtered.length} of {products.length} products
        </p>
      )}
      {!loading && !error && filtered.length === 0 && <p>No products found.</p>}

      <div className="grid">
        {filtered.map((p) => (
          <article className="card" key={p.id}>
            <div className="card-img">{p.emoji || "📦"}</div>
            <div className="card-body">
              <span className="tag">{p.category || "Uncategorized"}</span>
              <h3>{p.name}</h3>
              {p.description && <p className="desc">{p.description}</p>}
              <p className="price">Rs {Number(p.price).toLocaleString()}</p>
              <p className={p.stock > 0 ? "stock" : "stock out"}>
                {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
              </p>
              <div className="card-actions">
                <button className="btn" disabled={p.stock <= 0} onClick={() => addToCart(p)}>
                  Add to cart
                </button>
                {showManage && (
                  <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}