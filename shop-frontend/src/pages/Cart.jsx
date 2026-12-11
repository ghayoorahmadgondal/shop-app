import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";
import { useApp } from "../context/AppContext.jsx";

export default function Cart() {
  const { cart, changeQty, removeItem, clearCart, cartTotal, user } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheckout = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      setLoading(true);
      setError("");
      await api.post("/orders", {
        user_id: user.id,
        items: cart.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      });
      clearCart();
      navigate("/orders");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <section>
        <h1>Your cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/" className="btn">Browse products</Link>
      </section>
    );
  }

  return (
    <section>
      <h1>Your cart</h1>

      <div className="cart-list">
        {cart.map((item) => (
          <div className="cart-item" key={item.id}>
            <div className="cart-info">
              <h3>{item.name}</h3>
              <p>Rs {item.price.toLocaleString()}</p>
            </div>

            <div className="qty">
              <button onClick={() => changeQty(item.id, -1)}>−</button>
              <span>{item.quantity}</span>
              <button onClick={() => changeQty(item.id, 1)}>+</button>
            </div>

            <strong className="line-total">Rs {(item.price * item.quantity).toLocaleString()}</strong>

            <button className="btn btn-danger" onClick={() => removeItem(item.id)}>
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <h2>Total: Rs {cartTotal.toLocaleString()}</h2>
        {error && <p className="error">{error}</p>}
        {!user && <p>Please log in to place your order.</p>}
        <button className="btn" onClick={handleCheckout} disabled={loading}>
          {loading ? "Placing order..." : user ? "Place order" : "Login to checkout"}
        </button>
      </div>
    </section>
  );
}