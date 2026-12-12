import { useEffect, useState } from "react";
import { api, asList } from "../../api.js";
import { rs } from "../../utils.js";

const emptyForm = {
  name: "",
  description: "",
  emoji: "",
  price: "",
  stock: "",
  category_id: "",
  subcategory_id: "",
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subs, setSubs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [p, c, s] = await Promise.all([
        api.get("/products/all"),
        api.get("/categories"),
        api.get("/subcategories"),
      ]);
      setProducts(asList(p));
      setCategories(asList(c));
      setSubs(asList(s));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const formSubs = subs.filter((s) => String(s.category_id) === String(form.category_id));

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const startEdit = (p) => {
    setForm({
      name: p.name,
      description: p.description || "",
      emoji: p.emoji || "",
      price: p.price,
      stock: p.stock,
      category_id: p.category_id || "",
      subcategory_id: p.subcategory_id || "",
    });
    setEditingId(p.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMsg("");
    const payload = {
      name: form.name,
      description: form.description || null,
      emoji: form.emoji || null,
      price: Number(form.price),
      stock: Number(form.stock || 0),
      category_id: form.category_id ? Number(form.category_id) : null,
      subcategory_id: form.subcategory_id ? Number(form.subcategory_id) : null,
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setMsg("Product updated");
      } else {
        await api.post("/products", payload);
        setMsg("Product added");
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemove = async (p) => {
    if (!confirm(`Remove "${p.name}"?`)) return;
    try {
      const res = await api.del(`/products/${p.id}`);
      setMsg(res.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRestore = async (p) => {
    try {
      await api.put(`/products/${p.id}`, { is_active: true });
      setMsg(`"${p.name}" is visible in the shop again`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const shown = products.filter((p) =>
    `${p.name} ${p.category || ""} ${p.subcategory || ""}`.toLowerCase().includes(search.toLowerCase())
  );

  const stockChip = (p) => {
    if (p.stock === 0) return <span className="chip out">Out of stock</span>;
    if (p.stock <= 10) return <span className="chip low">{p.stock} left</span>;
    return <span className="chip ok">{p.stock} in stock</span>;
  };

  return (
    <section>
      <div className="page-head">
        <h1>Products</h1>
        <button
          className="btn"
          onClick={() => {
            if (showForm) resetForm();
            else setShowForm(true);
          }}
        >
          {showForm ? "Close form" : "+ Add product"}
        </button>
      </div>

      {msg && <p className="ok-msg">{msg}</p>}
      {error && <p className="error">{error}</p>}

      {showForm && (
        <form className="panel admin-form" onSubmit={handleSubmit}>
          <h3 className="wide">{editingId ? "Edit product" : "New product"}</h3>
          <input
            placeholder="Product name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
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
            onChange={(e) => setForm({ ...form, category_id: e.target.value, subcategory_id: "" })}
          >
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={form.subcategory_id}
            onChange={(e) => setForm({ ...form, subcategory_id: e.target.value })}
            disabled={!form.category_id}
          >
            <option value="">No sub category</option>
            {formSubs.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <input
            className="wide"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="wide" style={{ display: "flex", gap: 10 }}>
            <button className="btn">{editingId ? "Save changes" : "Add product"}</button>
            <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>
          </div>
        </form>
      )}

      <div className="filters" style={{ gridTemplateColumns: "1fr" }}>
        <input placeholder="Search by name, category..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading && <p>Loading...</p>}

      <div className="table-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {!loading && shown.length === 0 && (
              <tr><td colSpan="6" className="muted">No products found.</td></tr>
            )}
            {shown.map((p) => {
              const discount = Number(p.discount_percent);
              return (
                <tr key={p.id} style={{ opacity: p.is_active ? 1 : 0.55 }}>
                  <td>
                    <strong>{p.emoji || "📦"} {p.name}</strong>
                  </td>
                  <td>
                    {p.category || "-"}
                    {p.subcategory && <div className="muted">{p.subcategory}</div>}
                  </td>
                  <td>
                    {discount > 0 ? (
                      <>
                        <span className="old-price">{rs(p.price)}</span>
                        <strong>{rs(p.final_price)}</strong>
                        <span className="chip ok" style={{ marginLeft: 6 }}>-{discount}%</span>
                      </>
                    ) : (
                      rs(p.price)
                    )}
                  </td>
                  <td>{stockChip(p)}</td>
                  <td>
                    {p.is_active ? <span className="chip ok">Visible</span> : <span className="chip off">Hidden</span>}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="btn btn-outline btn-sm" onClick={() => startEdit(p)}>Edit</button>{" "}
                    {p.is_active ? (
                      <button className="btn btn-danger btn-sm" onClick={() => handleRemove(p)}>Remove</button>
                    ) : (
                      <button className="btn btn-sm" onClick={() => handleRestore(p)}>Restore</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}