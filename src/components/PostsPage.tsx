import { usePosts } from '../hooks/usePosts';
import { useAuthStore } from '../store/authStore';
import { Link } from 'react-router-dom';
import { Post } from '../types/post';
import './PostsPage.css';

export default function PostsPage() {
  const { data: posts, isLoading, isError, error, refetch } = usePosts();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  // ✅ State 1: Loading (Skeleton Loader)
  if (isLoading) {
    return (
      <div className="posts-page">
        <header className="posts-header">
          <h1>📝 ProSensia Posts</h1>
          <div className="header-actions">
            <span>👋 {user?.firstName}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </header>
        <div className="skeleton-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-title"></div>
              <div className="skeleton-body"></div>
              <div className="skeleton-body"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ✅ State 2: Error (with Retry button)
  if (isError) {
    return (
      <div className="posts-page">
        <header className="posts-header">
          <h1>📝 ProSensia Posts</h1>
          <div className="header-actions">
            <span>👋 {user?.firstName}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </header>
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h2>Failed to load posts</h2>
          <p>{error?.message || 'Something went wrong'}</p>
          <button onClick={() => refetch()} className="retry-btn">
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  // ✅ State 3: Success (Data Display)
  return (
    <div className="posts-page">
      <header className="posts-header">
        <h1>📝 ProSensia Posts</h1>
        <div className="header-actions">
          <Link to="/" className="nav-link">Products</Link>
          <Link to="/cart" className="nav-link">Cart</Link>
          <span>👋 {user?.firstName}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="posts-grid">
        {posts?.map((post: Post) => (
          <div key={post.id} className="post-card">
            <div className="post-id">#{post.id}</div>
            <h3 className="post-title">{post.title}</h3>
            <p className="post-body">{post.body}</p>
            <div className="post-footer">
              <span className="post-user">User ID: {post.userId}</span>
            </div>
          </div>
        ))}
      </div>

      {posts?.length === 0 && (
        <div className="no-data">
          <p>No posts available</p>
        </div>
      )}
    </div>
  );
}