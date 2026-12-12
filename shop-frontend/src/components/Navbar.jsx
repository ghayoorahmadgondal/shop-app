
import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import "./Navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout, cartCount } = useApp();
  const navigate = useNavigate();

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate("/");
  };

  return (
    <header className="shop-header">
      <div className="shop-header-inner">
        <Link to="/" className="shop-brand" onClick={close}>
          <span className="brand-mark">S</span>
          <span>Shop<span className="brand-period">.</span></span>
        </Link>

        <button
          className="shop-menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? "✕" : "☰"}
        </button>

        <nav className={`shop-navigation ${open ? "is-open" : ""}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <NavLink to="/orders" onClick={close}>My Orders</NavLink>

          {isAdmin && (
            <NavLink to="/admin" onClick={close}>Admin Panel</NavLink>
          )}

          <NavLink to="/cart" className="shop-cart-link" onClick={close}>
            <span aria-hidden="true">🛒</span>
            Cart
            {cartCount > 0 && (
              <span className="shop-cart-count">{cartCount}</span>
            )}
          </NavLink>

          {user ? (
            <div className="shop-account-area">
              <span className="shop-account-name">
                {user.name || "Account"}
              </span>
              <button
                className="shop-logout-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <NavLink className="shop-login-button" to="/login" onClick={close}>
              Sign in
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
