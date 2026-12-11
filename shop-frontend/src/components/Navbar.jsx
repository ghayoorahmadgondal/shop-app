import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout, cartCount } = useApp();
  const navigate = useNavigate();

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo" onClick={close}>
          🛍️ Shop
        </Link>

        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? "✕" : "☰"}
        </button>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          <NavLink to="/" end onClick={close}>Products</NavLink>
          <NavLink to="/orders" onClick={close}>Orders</NavLink>
          <NavLink to="/cart" onClick={close}>
            Cart {cartCount > 0 && <span className="badge">{cartCount}</span>}
          </NavLink>
          {user ? (
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout ({user.name})
            </button>
          ) : (
            <NavLink to="/login" onClick={close}>Login</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}