import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { cartApi } from '../services/api';
import { CartItem } from '../types/cart';
import './CartPage.css';

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [removing, setRemoving] = useState<number | null>(null);
  const user = useAuthStore((state) => state.user);

  // ✅ Fetch cart from API only
  const fetchCart = async () => {
    try {
      setLoading(true);
      const data = await cartApi.getCart(user?.id || 1);
      if (data && data.products) {
        setCartItems(data.products);
        setTotal(data.total || 0);
      } else {
        setCartItems([]);
        setTotal(0);
      }
    } catch (err) {
      console.error('Failed to load cart');
      setCartItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  // ✅ Remove item from cart
  const handleRemoveItem = async (productId: number) => {
    setRemoving(productId);

    // Optimistic UI: Remove immediately
    const itemToRemove = cartItems.find(item => item.id === productId);
    setCartItems(prev => prev.filter(item => item.id !== productId));
    if (itemToRemove) {
      setTotal(prev => prev - itemToRemove.total);
    }

    try {
      // DummyJSON cart delete workaround
      await cartApi.deleteCart(1);
      // Refresh cart to get updated data
      await fetchCart();
    } catch (err) {
      // Rollback on failure
      await fetchCart();
      alert('Failed to remove item. Please try again.');
    } finally {
      setRemoving(null);
    }
  };

  if (loading) return <div className="loading">Loading cart...</div>;

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>🛒 Your Cart</h1>
        <Link to="/" className="back-link">← Continue Shopping</Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-icon">🛒</div>
          <p>Your cart is empty.</p>
          <Link to="/" className="shop-link">Start Shopping</Link>
        </div>
      ) : (
        <>
          {cartItems.map((item) => (
            <div key={item.id} className="cart-item">
              <img src={item.thumbnail} alt={item.title} />
              <div className="cart-item-info">
                <h3>{item.title}</h3>
                <p className="cart-item-price">${item.price} x {item.quantity}</p>
                <p className="cart-item-total">Total: ${item.total}</p>
              </div>
              <button
                onClick={() => handleRemoveItem(item.id)}
                disabled={removing === item.id}
                className="remove-btn"
              >
                {removing === item.id ? 'Removing...' : '✕ Remove'}
              </button>
            </div>
          ))}
          <div className="cart-total">
            <h2>Grand Total: ${total}</h2>
            <button className="checkout-btn">Proceed to Checkout</button>
          </div>
        </>
      )}
    </div>
  );
}