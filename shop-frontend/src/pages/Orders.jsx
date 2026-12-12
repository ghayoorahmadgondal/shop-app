import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, asList } from "../api.js";
import { useApp } from "../context/AppContext.jsx";
import OrderTimeline from "../components/Timeline.jsx";
import { fmtDate, rs } from "../utils.js";

export default function Orders() {
  const { user } = useApp();
  const [orders, setOrders] = useState([]);
  const [details, setDetails] = useState({});
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    try {
      setError("");
      setOrders(asList(await api.get("/orders")));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    loadOrders();
    const t = setInterval(loadOrders, 20000); // keep statuses fresh
    return () => clearInterval(t);
  }, [user]);

  const toggle = async (id) => {
    if (openId === id) {
      setOpenId(null);
      return;
    }
    setOpenId(id);
    try {
      const data = await api.get(`/orders/${id}`);
      setDetails((prev) => ({ ...prev, [id]: data }));
    } catch (err) {
      alert(err.message);
    }
  };

  if (!user) {
    return (
      <section>
        <h1>My orders</h1>
        <p>Please log in to see your orders.</p>
        <br />
        <Link to="/login" className="btn">Login</Link>
      </section>
    );
  }

  return (
    <section>
      <h1>My orders</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && orders.length === 0 && <p>You have no orders yet.</p>}

      <div className="orders">
        {orders.map((o) => {
          const d = details[o.id];
          return (
            <div className="order" key={o.id}>
              <div className="order-head" onClick={() => toggle(o.id)}>
                <div>
                  <h3>Order #{o.id}</h3>
                  <p className="muted">
                    {fmtDate(o.created_at)} · {Number(o.items_count)} item(s)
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
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}