import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext.jsx";
import NotificationBell from "./NotificationBell.jsx";

const LINKS = [
  { to: "/admin", label: "Dashboard", icon: "📊", end: true },
  { to: "/admin/products", label: "Products", icon: "📦" },
  { to: "/admin/orders", label: "Orders", icon: "🧾" },
  { to: "/admin/categories", label: "Categories", icon: "🗂️" },
  { to: "/admin/discounts", label: "Discounts", icon: "🏷️" },
];

export default function AdminLayout() {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  return (
    <div className="admin">
      <aside className="admin-side">
        <Link to="/admin" className="admin-brand">🛠️ Admin</Link>
        <nav>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={!!l.end}>
              <span>{l.icon}</span> {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-top">
          <Link to="/" className="btn btn-outline btn-sm">← View shop</Link>
          <div className="admin-top-right">
            <NotificationBell />
            <span className="muted hide-sm">{user.name}</span>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Logout
            </button>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}