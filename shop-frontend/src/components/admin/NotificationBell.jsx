import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api.js";
import { fmtDate } from "../../utils.js";

const ICONS = { new_order: "🛒", low_stock: "⚠️" };

export default function NotificationBell() {
  const [data, setData] = useState({ unread: 0, items: [] });
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const lastId = useRef(null);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await api.get("/admin/notifications");
      const newest = res.items.length ? res.items[0].id : 0;

      if (lastId.current === null) {
        lastId.current = newest; // first load: no pop-up
      } else if (newest > lastId.current) {
        const fresh = res.items.find((n) => n.id > lastId.current && !n.is_read);
        if (fresh) {
          setToast(fresh);
          setTimeout(() => setToast(null), 6000);
        }
        lastId.current = newest;
      }
      setData(res);
    } catch {
      /* ignore network hiccups */
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  const openNotification = async (n) => {
    setOpen(false);
    setToast(null);
    try {
      await api.patch(`/admin/notifications/${n.id}/read`);
    } catch {
      /* ignore */
    }
    load();
    if (n.order_id) navigate(`/admin/orders?open=${n.order_id}`);
  };

  const markAll = async () => {
    await api.patch("/admin/notifications/read-all");
    load();
  };

  return (
    <div className="bell">
      <button className="bell-btn" onClick={() => setOpen(!open)} aria-label="Notifications">
        🔔
        {data.unread > 0 && <span className="bell-badge">{data.unread}</span>}
      </button>

      {open && (
        <div className="bell-menu">
          <div className="bell-head">
            <strong>Notifications</strong>
            <button className="link-btn" onClick={markAll}>Mark all read</button>
          </div>
          <div className="bell-list">
            {data.items.length === 0 && <p style={{ padding: 14 }} className="muted">Nothing yet.</p>}
            {data.items.map((n) => (
              <div
                key={n.id}
                className={`bell-item ${n.is_read ? "" : "unread"}`}
                onClick={() => openNotification(n)}
              >
                <span>{ICONS[n.type] || "🔔"}</span>
                <div>
                  <div>{n.message}</div>
                  <div className="muted">{fmtDate(n.created_at)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" onClick={() => openNotification(toast)}>
          {ICONS[toast.type] || "🔔"} {toast.message}
        </div>
      )}
    </div>
  );
}