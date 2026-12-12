
import React, { useEffect, useMemo, useState } from "react";
import "./Products.css";
import { api, asList } from "../api";
import { useApp } from "../context/AppContext";

export default function Products() {
  const { addToCart, cartCount } = useApp();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products from the MySQL-backed API
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const data = await api.get("/products");
        setProducts(asList(data));
      } catch (err) {
        setError(err.message || "Unable to load products.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // Get categories from the database products
  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        products
          .map((product) => product.category)
          .filter(Boolean)
      ),
    ];
  }, [products]);

  // Search, filter and sort products
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(searchText) ||
        product.description?.toLowerCase().includes(searchText) ||
        product.category?.toLowerCase().includes(searchText);

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "low") {
      result.sort(
        (a, b) =>
          Number(a.final_price ?? a.price) -
          Number(b.final_price ?? b.price)
      );
    } else if (sort === "high") {
      result.sort(
        (a, b) =>
          Number(b.final_price ?? b.price) -
          Number(a.final_price ?? a.price)
      );
    } else {
      result.sort((a, b) => Number(b.id) - Number(a.id));
    }

    return result;
  }, [products, search, category, sort]);

  function toggleFavorite(id) {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function handleAddToCart(product) {
    addToCart(product);
  }

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-PK");

  return (
    <div className="shop-page">
      {/* Navigation */}
      <nav className="shop-navbar">
        <a href="/" className="shop-logo">
          <span>Shop</span>
          <span className="logo-dot">.</span>
        </a>

        <div className="nav-links">
          <a href="#products">Products</a>
          <a href="#products">Categories</a>
          <a href="#footer">Contact</a>
        </div>

        <a href="/cart" className="cart-button">
          🛒 Cart
          <span className="cart-count">{cartCount}</span>
        </a>
      </nav>

      {/* Hero */}
      <section className="shop-hero">
        <div>
          <span className="hero-label">
            YOUR DAILY SHOPPING DESTINATION
          </span>

          <h1>
            Discover Products
            <br />
            You'll Love.
          </h1>

          <p>
            Find quality products at great prices.
            Simple shopping, delivered to your door.
          </p>

          <a href="#products" className="hero-button">
            Explore Products →
          </a>
        </div>
      </section>

      {/* Products */}
      <main className="products-container" id="products">
        <div className="section-heading">
          <div>
            <span className="section-label">OUR COLLECTION</span>
            <h2>Explore Products</h2>
            <p>Find the perfect product for your needs.</p>
          </div>

          <span className="product-total">
            {filteredProducts.length} Products
          </span>
        </div>

        {/* Search and filters */}
        <div className="filter-panel">
          <input
            type="search"
            placeholder="Search your favourite products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Newest First</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        <p className="results-text">
          Showing {filteredProducts.length} products
        </p>

        {/* Loading */}
        {loading && (
          <div className="empty-state">
            <h3>Loading products...</h3>
            <p>Please wait while we load products from the database.</p>
          </div>
        )}

        {/* API error */}
        {!loading && error && (
          <div className="empty-state">
            <h3>Unable to load products</h3>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {/* Product cards */}
        {!loading && !error && (
          <div className="products-grid">
            {filteredProducts.map((product) => {
              const originalPrice = Number(product.price || 0);
              const finalPrice = Number(
                product.final_price ?? product.price ?? 0
              );
              const stock = Number(product.stock || 0);
              const discount = Number(product.discount_percent || 0);

              return (
                <article className="product-card" key={product.id}>
                  <div className="product-image-wrapper">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="product-image"
                        loading="lazy"
                      />
                    ) : (
                      <div className="product-placeholder">
                        {product.emoji || "🛍️"}
                      </div>
                    )}

                    {discount > 0 && (
                      <span className="product-tag">
                        {discount}% OFF
                      </span>
                    )}

                    <button
                      className={`favorite-button ${
                        favorites.includes(product.id) ? "active" : ""
                      }`}
                      onClick={() => toggleFavorite(product.id)}
                      aria-label="Toggle favorite"
                    >
                      {favorites.includes(product.id) ? "♥" : "♡"}
                    </button>
                  </div>

                  <div className="product-info">
                    <span className="product-category">
                      {product.category || "General"}
                      {product.subcategory
                        ? ` / ${product.subcategory}`
                        : ""}
                    </span>

                    <h3>{product.name}</h3>

                    <p className="product-description">
                      {product.description || "Quality product for your needs."}
                    </p>

                    <div className="product-bottom">
                      <div>
                        <strong className="product-price">
                          Rs {formatPrice(finalPrice)}
                        </strong>

                        {discount > 0 && (
                          <del className="old-price">
                            Rs {formatPrice(originalPrice)}
                          </del>
                        )}

                        <small className="stock">
                          {stock > 0
                            ? `${stock} in stock`
                            : "Out of stock"}
                        </small>
                      </div>

                      <button
                        className="add-button"
                        disabled={stock <= 0}
                        onClick={() => handleAddToCart(product)}
                      >
                        {stock > 0 ? "+ Add" : "Sold Out"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="empty-state">
            <h3>No products found</h3>
            <p>Try another search or category.</p>

            <button
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </main>

      <footer id="footer" className="shop-footer">
        <h3>Shop.</h3>
        <p>Quality products. Better shopping.</p>
        <small>© 2026 Shop. All rights reserved.</small>
      </footer>
    </div>
  );
}
