import { Navigate, Link } from "react-router-dom";
import { useApp } from "../../context/AppContext.jsx";

export default function AdminRoute({ children }) {
  const { user } = useApp();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== "admin") {
    return (
      <div className="container">
        <h1>Admins only</h1>
        <p>Your account does not have access to this area.</p>
        <br />
        <Link to="/" className="btn">Back to shop</Link>
      </div>
    );
  }
  return children;
}