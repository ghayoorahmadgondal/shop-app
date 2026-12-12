import { useEffect, useState } from "react";
import { api, asList } from "../../api.js";

export default function AdminDiscounts() {
  const [discounts, setDiscounts] = useState([]);
  const [cats, setCats] = useState([]);
  const [subs, setSubs] = useState([]);
  const [form, setForm] = useState({ category_id: "", subcategory_id: "", percent: "" });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [d, c, s] = await Promise.all([
        api.get("/discounts"),
        api.get("/categories"),
        api.get("/subcategories"),
      ]);
      setDiscounts(asList(d));
      setCats(asList(c));
      setSubs(asList(s));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const formSubs = subs.filter((s) => String(s.category_id) === form.category_id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await api.post("/discounts", {
        category_id: Number(form.category_id),
        subcategory_id: form.subcategory_id ? Number(form.subcategory_id) : null,
        percent: Number(form.percent),
      });
      setMsg("Discount saved. The shop shows the new prices right away.");
      setForm({ category_id: "", subcategory_id: "", percent: "" });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggle = async (d) => {
    try {
      await api.patch(`/discounts/${d.id}`, { active: !d.active });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (d) => {
    if (!confirm("Remove this discount?")) return;
    try {
      await api.del(`/discounts/${d.id}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <div className="page-head">
        <h1>Discounts</h1>
      </div>

      <div className="note">
        Pick a category to discount all its products, or also pick a sub category to discount only that
        sub category. If a product has both, the <strong>sub category discount wins</strong>.
      </div>

      {msg && <p className="ok-msg">{msg}</p>}
      {error && <p className="error">{error}</p>}

      <form className="panel admin-form" onSubmit={handleSubmit}>
        <select
          value={form.category_id}
          onChange={(e) => setForm({ ...form, category_id: e.target.value, subcategory_id: "" })}
          required
        >
          <option value="">Choose category</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          value={form.subcategory_id}
          onChange={(e) => setForm({ ...form, subcategory_id: e.target.value })}
          disabled={!form.category_id}
        >
          <option value="">Whole category</option>
          {formSubs.map((s) => (
            <option key={s.id} value={s.id}>{s.name} only</option>
          ))}
        </select>

        <input
          type="number"
          min="1"
          max="90"
          step="0.5"
          placeholder="Discount %"
          value={form.percent}
          onChange={(e) => setForm({ ...form, percent: e.target.value })}
          required
        />
        <button className="btn">Apply discount</button>
      </form>

      <div className="table-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>Applies to</th><th>Discount</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {discounts.length === 0 && (
              <tr><td colSpan="4" className="muted">No discounts yet.</td></tr>
            )}
            {discounts.map((d) => (
              <tr key={d.id}>
                <td>
                  <strong>{d.category}</strong>
                  {d.subcategory ? ` › ${d.subcategory}` : " (whole category)"}
                </td>
                <td><strong>{Number(d.percent)}%</strong></td>
                <td>
                  <span className={`chip ${d.active ? "ok" : "off"}`}>{d.active ? "Active" : "Paused"}</span>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button className="btn btn-outline btn-sm" onClick={() => toggle(d)}>
                    {d.active ? "Pause" : "Activate"}
                  </button>{" "}
                  <button className="btn btn-danger btn-sm" onClick={() => remove(d)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}