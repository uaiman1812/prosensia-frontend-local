import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { productsApi, cartApi } from '../services/api';
import { Product } from '../types/product';
import './ProductsPage.css';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState<{ [key: number]: number }>({});
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productsApi.getAll();
        setProducts(data);
      } catch (err) {
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // ✅ Add to Cart - Optimistic UI with navigation to cart
  const handleAddToCart = async (productId: number) => {
    // Step 1: IMMEDIATE UI UPDATE (Optimistic)
    setCartCount((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));

    // Step 2: API Call
    try {
      await cartApi.addToCart(user?.id || 1, productId, 1);
      // Step 3: Navigate to cart page to see updated cart
      navigate('/cart');
    } catch (err) {
      // Step 4: ROLLBACK on failure
      setCartCount((prev) => {
        const newCart = { ...prev };
        if (newCart[productId] > 0) {
          newCart[productId] -= 1;
          if (newCart[productId] === 0) delete newCart[productId];
        }
        return newCart;
      });
      alert('Failed to add to cart. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="products-page">
      <header className="products-header">
        <h1>🛍️ ProSensia Store</h1>
        <div className="header-actions">
          <Link to="/cart" className="cart-link">🛒 Cart</Link>
          <span>👋 {user?.firstName}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="products-grid">
        {products.map((product) => (
          <div key={product.id} className="product-card">
            <img src={product.thumbnail || product.image} alt={product.title} loading="lazy" />
            <div className="product-info">
              <h3>{product.title}</h3>
              <div className="price">${product.price}</div>
              <div className="category">{product.category}</div>
              <div className="cart-controls">
                <button
                  onClick={() => handleAddToCart(product.id)}
                  className="add-to-cart-btn"
                >
                  🛒 Add to Cart
                </button>
                {cartCount[product.id] > 0 && (
                  <span className="cart-badge">{cartCount[product.id]}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <div className="no-data">
          <p>No products available</p>
        </div>
      )}
    </div>
  );
}