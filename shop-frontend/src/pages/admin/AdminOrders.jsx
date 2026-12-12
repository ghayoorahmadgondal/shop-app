import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, asList } from "../../api.js";
import OrderTimeline from "../../components/Timeline.jsx";
import { rs, fmtDate, STATUSES } from "../../utils.js";

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(params.get("open") ? Number(params.get("open")) : null);
  const [details, setDetails] = useState({});
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const q = filter === "all" ? "" : `?status=${filter}`;
      setOrders(asList(await api.get(`/orders${q}`)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (id) => {
    try {
      const data = await api.get(`/orders/${id}`);
      setDetails((prev) => ({ ...prev, [id]: data }));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadOrders();
    const t = setInterval(loadOrders, 15000);
    return () => clearInterval(t);
  }, [filter]);

  useEffect(() => {
    if (openId) loadDetail(openId);
  }, [openId]);

  const d = openId ? details[openId] : null;

  useEffect(() => {
    if (d) setStatus(d.status);
  }, [d?.status, openId]);

  const toggle = (id) => {
    setNote("");
    setMsg("");
    setParams({}, { replace: true });
    setOpenId(openId === id ? null : id);
  };

  const updateStatus = async () => {
    setMsg("");
    setError("");
    try {
      await api.patch(`/orders/${openId}/status`, { status, note });
      setNote("");
      setMsg("Status updated");
      await loadOrders();
      await loadDetail(openId);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <div className="page-head">
        <h1>Orders</h1>
        <button className="btn btn-outline btn-sm" onClick={loadOrders}>Refresh</button>
      </div>

      <div className="tabs">
        {["all", ...STATUSES].map((s) => (
          <button key={s} className={`tab ${filter === s ? "active" : ""}`} onClick={() => setFilter(s)}>
            {s}
          </button>
        ))}
      </div>

      {msg && <p className="ok-msg">{msg}</p>}
      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && orders.length === 0 && <p>No orders found.</p>}

      <div className="orders">
        {orders.map((o) => (
          <div className="order" key={o.id}>
            <div className="order-head" onClick={() => toggle(o.id)}>
              <div>
                <h3>Order #{o.id}</h3>
                <p className="muted">
                  {o.customer} · {fmtDate(o.created_at)} · {Number(o.items_count)} item(s)
                </p>
              </div>
              <div className="order-right">
                <strong>{rs(o.total)}</strong>
                <span className={`status ${o.status}`}>{o.status}</span>
              </div>
            </div>

            {openId === o.id && (
              <div className="order-body">
                {!d ? (
                  <p>Loading...</p>
                ) : (
                  <>
                    <p className="muted" style={{ marginTop: 10 }}>
                      Customer: {d.customer} ({d.email})
                    </p>

                    <OrderTimeline status={d.status} history={d.history} />

                    <div>
                      {d.items.map((item) => (
                        <div className="item-line" key={item.product_id}>
                          <span>
                            {item.emoji} {item.name} × {item.quantity}
                            {Number(item.discount_percent) > 0 && (
                              <span className="chip ok" style={{ marginLeft: 8 }}>
                                -{Number(item.discount_percent)}%
                              </span>
                            )}
                          </span>
                          <strong>{rs(item.price * item.quantity)}</strong>
                        </div>
                      ))}
                    </div>

                    {d.status === "cancelled" ? (
                      <p className="muted" style={{ marginTop: 12 }}>
                        Cancelled orders cannot be changed. Their stock was returned.
                      </p>
                    ) : (
                      <div className="status-update">
                        <select value={status} onChange={(e) => setStatus(e.target.value)}>
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <input
                          placeholder="Note for the history (optional)"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                        />
                        <button className="btn" onClick={updateStatus} disabled={status === d.status}>
                          Update status
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}