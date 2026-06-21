import axios from 'axios';

const API_URL = 'https://dummyjson.com';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add token to every request
api.interceptors.request.use((config) => {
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

// Auth API
export const authApi = {
  login: async (username: string, password: string) => {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Products API
export const productsApi = {
  getAll: async () => {
    const response = await api.get('/products?limit=20');
    return response.data.products;
  },
  getById: async (id: number) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },
};

// Cart API
export const cartApi = {
  getCart: async (userId: number) => {
    const response = await api.get(`/carts/user/${userId}`);
    return response.data.carts[0];
  },
  addToCart: async (userId: number, productId: number, quantity: number) => {
    const response = await api.post('/carts/add', {
      userId,
      products: [{ id: productId, quantity }],
    });
    return response.data;
  },
  deleteCart: async (cartId: number) => {
    const response = await api.delete(`/carts/${cartId}`);
    return response.data;
  },
};