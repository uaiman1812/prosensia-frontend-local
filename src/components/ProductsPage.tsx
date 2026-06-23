import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { usePaginatedProducts } from '../hooks/usePaginatedProducts';
import { cartApi } from '../services/api';
import './ProductsPage.css';

export default function ProductsPage() {
  const [page, setPage] = useState(1);
  const limit = 10;
  const { data, isLoading, isError, error, refetch } = usePaginatedProducts({ page, limit });
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const [cartCount, setCartCount] = useState<{ [key: number]: number }>({});

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  // ✅ Optimistic UI — Add to Cart
  const handleAddToCart = async (productId: number) => {
    // Step 1: IMMEDIATE UI UPDATE
    setCartCount((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));

    // Step 2: API Call
    try {
      await cartApi.addToCart(user?.id || 1, productId, 1);
      console.log('Cart updated successfully');
    } catch (err) {
      // Step 3: ROLLBACK on failure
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

  // ✅ Loading State
  if (isLoading) {
    return (
      <div className="products-page">
        <header className="products-header">
          <h1>🛍️ ProSensia Products</h1>
          <div className="header-actions">
            <Link to="/posts" className="nav-link">Posts</Link>
            <Link to="/cart" className="nav-link">Cart</Link>
            <span>👋 {user?.firstName}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </header>
        <div className="skeleton-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-title"></div>
              <div className="skeleton-body"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ✅ Error State
  if (isError) {
    return (
      <div className="products-page">
        <header className="products-header">
          <h1>🛍️ ProSensia Products</h1>
          <div className="header-actions">
            <span>👋 {user?.firstName}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </header>
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h2>Failed to load products</h2>
          <p>{error?.message || 'Something went wrong'}</p>
          <button onClick={() => refetch()} className="retry-btn">Retry</button>
        </div>
      </div>
    );
  }

  // ✅ Success State
  return (
    <div className="products-page">
      <header className="products-header">
        <h1>🛍️ ProSensia Products</h1>
        <div className="header-actions">
          <Link to="/posts" className="nav-link">Posts</Link>
          <Link to="/cart" className="nav-link">Cart</Link>
          <span>👋 {user?.firstName}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="products-grid">
        {data?.data && data.data.length > 0 ? (
          data.data.map((product: any) => (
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
          ))
        ) : (
          <div className="no-data">No products available</div>
        )}
      </div>

      {/* ✅ Pagination Controls */}
      <div className="pagination-controls">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="pagination-btn"
        >
          ◀ Previous
        </button>
        <span className="pagination-info">
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="pagination-btn"
        >
          Next ▶
        </button>
      </div>
    </div>
  );
}