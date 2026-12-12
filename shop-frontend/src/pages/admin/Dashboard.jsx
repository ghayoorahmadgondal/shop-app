import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api.js";
import { rs, STATUSES, fmtDate } from "../../utils.js";

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      setS(await api.get("/admin/stats"));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!s) return <p>Loading...</p>;

  const maxRevenue = Math.max(...s.last7.map((d) => d.revenue), 1);
  const statusCount = Object.fromEntries(s.byStatus.map((r) => [r.status, r.count]));
  const maxStatus = Math.max(...STATUSES.map((st) => statusCount[st] || 0), 1);

  const cards = [
    ["Revenue", rs(s.revenue)],
    ["Total orders", s.total_orders],
    ["Pending orders", s.pending_orders],
    ["Active products", s.products],
    ["Customers", s.customers],
    ["Active discounts", s.active_discounts],
  ];

  return (
    <section>
      <div className="page-head">
        <h1>Dashboard</h1>
        <button className="btn btn-outline btn-sm" onClick={load}>Refresh</button>
      </div>

      <div className="stats">
        {cards.map(([label, value]) => (
          <div className="stat" key={label}>
            <div className="num">{value}</div>
            <div className="lbl">{label}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="box">
          <h3>Revenue, last 7 days</h3>
          <div className="bars">
            {s.last7.map((d) => (
              <div className="bar-col" key={d.date} title={`${rs(d.revenue)} · ${d.orders} orders`}>
                <span className="muted">{d.revenue > 0 ? Math.round(d.revenue / 100) / 10 + "k" : ""}</span>
                <div className="bar" style={{ height: `${(d.revenue / maxRevenue) * 100}%` }} />
                <span className="muted">
                  {new Date(d.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" })}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="box">
          <h3>Orders by status</h3>
          {STATUSES.map((st) => (
            <div className="hbar-row" key={st}>
              <span style={{ textTransform: "capitalize" }}>{st}</span>
              <div className="hbar">
                <span style={{ width: `${((statusCount[st] || 0) / maxStatus) * 100}%` }} />
              </div>
              <strong>{statusCount[st] || 0}</strong>
            </div>
          ))}
        </div>

        <div className="box">
          <h3>Top selling products</h3>
          {s.topProducts.length === 0 && <p className="muted">No sales yet.</p>}
          {s.topProducts.map((p) => (
            <div className="item-line" key={p.id}>
              <span>{p.emoji || "📦"} {p.name}</span>
              <span>
                <strong>{Number(p.sold)}</strong> sold · {rs(p.revenue)}
              </span>
            </div>
          ))}
        </div>

        <div className="box">
          <h3>Low stock</h3>
          {s.lowStock.length === 0 && <p className="muted">All products are well stocked.</p>}
          {s.lowStock.map((p) => (
            <div className="item-line" key={p.id}>
              <span>{p.emoji || "📦"} {p.name}</span>
              <span className={`chip ${p.stock === 0 ? "out" : "low"}`}>{p.stock} left</span>
            </div>
          ))}
          <br />
          <Link to="/admin/products" className="link-btn">Manage products</Link>
        </div>
      </div>

      <div className="box" style={{ marginTop: 16 }}>
        <h3>Recent orders</h3>
        <div className="table-wrap" style={{ border: "none" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {s.recentOrders.length === 0 && (
                <tr><td colSpan="5" className="muted">No orders yet.</td></tr>
              )}
              {s.recentOrders.map((o) => (
                <tr key={o.id}>
                  <td><Link className="link-btn" to={`/admin/orders?open=${o.id}`}>#{o.id}</Link></td>
                  <td>{o.customer}</td>
                  <td>{fmtDate(o.created_at)}</td>
                  <td>{rs(o.total)}</td>
                  <td><span className={`status ${o.status}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}