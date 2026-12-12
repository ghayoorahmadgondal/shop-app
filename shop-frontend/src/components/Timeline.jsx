import { fmtDate } from "../utils.js";

const FLOW = ["pending", "paid", "shipped", "delivered"];

export default function OrderTimeline({ status, history = [] }) {
  const current = FLOW.indexOf(status);

  return (
    <div className="timeline">
      {status === "cancelled" ? (
        <p className="cancel-note">This order was cancelled</p>
      ) : (
        <div className="steps">
          {FLOW.map((s, i) => (
            <div key={s} className={`step ${i <= current ? "done" : ""} ${i === current ? "active" : ""}`}>
              <span className="dot">{i <= current ? "✓" : i + 1}</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <ul className="history">
          {history.map((h) => (
            <li key={h.id}>
              <strong style={{ textTransform: "capitalize" }}>{h.status}</strong>{" "}
              <span className="muted">{fmtDate(h.created_at)}</span>
              {h.note && <div className="muted">{h.note}</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}