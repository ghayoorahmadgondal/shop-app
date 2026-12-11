import { useEffect, useState } from "react";
import { api } from "../api.js";

const STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [details, setDetails] = useState({});
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    try {
      setError("");
      setOrders(await api.get("/orders"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const toggle = async (id) => {
    if (openId === id) {
      setOpenId(null);
      return;
    }
    setOpenId(id);
    if (!details[id]) {
      try {
        const data = await api.get(`/orders/${id}`);
        setDetails((prev) => ({ ...prev, [id]: data.items }));
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      loadOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <section>
      <h1>Orders</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && orders.length === 0 && <p>No orders yet.</p>}

      <div className="orders">
        {orders.map((o) => (
          <div className="order" key={o.id}>
            <div className="order-head" onClick={() => toggle(o.id)}>
              <div>
                <h3>Order #{o.id}</h3>
                <p className="muted">
                  {o.customer} · {new Date(o.created_at).toLocaleString()}
                </p>
              </div>
              <div className="order-right">
                <strong>Rs {Number(o.total).toLocaleString()}</strong>
                <span className={`status ${o.status}`}>{o.status}</span>
              </div>
            </div>

            {openId === o.id && (
              <div className="order-body">
                {!details[o.id] ? (
                  <p>Loading items...</p>
                ) : (
                  <ul>
                    {details[o.id].map((item) => (
                      <li key={item.product_id}>
                        {item.name} × {item.quantity} — Rs {Number(item.price).toLocaleString()}
                      </li>
                    ))}
                  </ul>
                )}
                <label className="status-select">
                  Status:{" "}
                  <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}