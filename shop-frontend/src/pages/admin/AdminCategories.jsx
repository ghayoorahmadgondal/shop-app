import { useEffect, useState } from "react";
import { api, asList } from "../../api.js";

export default function AdminCategories() {
  const [cats, setCats] = useState([]);
  const [subs, setSubs] = useState([]);
  const [newCat, setNewCat] = useState("");
  const [newSub, setNewSub] = useState({});
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [c, s] = await Promise.all([api.get("/categories"), api.get("/subcategories")]);
      setCats(asList(c));
      setSubs(asList(s));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const run = async (fn) => {
    setError("");
    try {
      await fn();
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const addCategory = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post("/categories", { name: newCat });
      setNewCat("");
    });
  };

  const deleteCategory = (c) => {
    if (!confirm(`Delete "${c.name}"? Its sub categories and discounts are removed, and its ${c.products} product(s) become uncategorized.`)) return;
    run(() => api.del(`/categories/${c.id}`));
  };

  const addSub = (e, catId) => {
    e.preventDefault();
    run(async () => {
      await api.post("/subcategories", { category_id: catId, name: newSub[catId] });
      setNewSub((prev) => ({ ...prev, [catId]: "" }));
    });
  };

  const deleteSub = (s) => {
    if (!confirm(`Delete sub category "${s.name}"?`)) return;
    run(() => api.del(`/subcategories/${s.id}`));
  };

  return (
    <section>
      <div className="page-head">
        <h1>Categories</h1>
      </div>

      {error && <p className="error">{error}</p>}

      <form className="panel form-row" onSubmit={addCategory}>
        <input placeholder="New category name" value={newCat} onChange={(e) => setNewCat(e.target.value)} required />
        <button className="btn">Add category</button>
      </form>

      {cats.map((c) => (
        <div className="cat-box" key={c.id}>
          <div className="page-head">
            <h3>
              {c.name} <span className="muted">({c.products} products)</span>
            </h3>
            <button className="btn btn-danger btn-sm" onClick={() => deleteCategory(c)}>Delete</button>
          </div>

          <div className="sub-list">
            {subs
              .filter((s) => s.category_id === c.id)
              .map((s) => (
                <span className="sub-chip" key={s.id}>
                  {s.name} ({s.products})
                  <button onClick={() => deleteSub(s)} aria-label="Delete sub category">✕</button>
                </span>
              ))}
            {subs.filter((s) => s.category_id === c.id).length === 0 && (
              <span className="muted">No sub categories yet</span>
            )}
          </div>

          <form className="form-row" onSubmit={(e) => addSub(e, c.id)}>
            <input
              placeholder={`New sub category in ${c.name}`}
              value={newSub[c.id] || ""}
              onChange={(e) => setNewSub((prev) => ({ ...prev, [c.id]: e.target.value }))}
              required
            />
            <button className="btn btn-outline">Add sub category</button>
          </form>
        </div>
      ))}
    </section>
  );
}