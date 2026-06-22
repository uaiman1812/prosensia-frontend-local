import axios from 'axios';

const API_URL = 'https://dummyjson.com';
const JSON_PLACEHOLDER_URL = 'https://jsonplaceholder.typicode.com';

// ✅ DummyJSON API (for auth, products, cart)
export const dummyApi = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ✅ JSONPlaceholder API (for posts)
export const jsonApi = axios.create({
  baseURL: JSON_PLACEHOLDER_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add token to DummyJSON requests
dummyApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth-storage');
  if (token) {
    try {
      const parsed = JSON.parse(token);
      const state = parsed.state;
      if (state?.user?.token) {
        config.headers.Authorization = `Bearer ${state.user.token}`;
      }
    } catch (e) {
      // ignore
    }
  }
  return config;
});

// ============ AUTH API ============
export const authApi = {
  login: async (username: string, password: string) => {
    const response = await dummyApi.post('/auth/login', { username, password });
    return response.data;
  },
  getCurrentUser: async () => {
    const response = await dummyApi.get('/auth/me');
    return response.data;
  },
};

// ============ PRODUCTS API ============
export const productsApi = {
  getAll: async () => {
    const response = await dummyApi.get('/products?limit=20');
    return response.data.products;
  },
  getById: async (id: number) => {
    const response = await dummyApi.get(`/products/${id}`);
    return response.data;
  },
};

// ============ CART API ============
export const cartApi = {
  getCart: async (userId: number) => {
    const response = await dummyApi.get(`/carts/user/${userId}`);
    return response.data.carts[0];
  },
  addToCart: async (userId: number, productId: number, quantity: number) => {
    const response = await dummyApi.post('/carts/add', {
      userId,
      products: [{ id: productId, quantity }],
    });
    return response.data;
  },
  deleteCart: async (cartId: number) => {
    const response = await dummyApi.delete(`/carts/${cartId}`);
    return response.data;
  },
};

// ============ POSTS API (JSONPlaceholder) ============
export const postsApi = {
  getAll: async () => {
    const response = await jsonApi.get('/posts?_limit=10');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await jsonApi.get(`/posts/${id}`);
    return response.data;
  },
};

// ============ USERS API (JSONPlaceholder) ============
export const usersApi = {
  getAll: async () => {
    const response = await jsonApi.get('/users');
    return response.data;
  },
};