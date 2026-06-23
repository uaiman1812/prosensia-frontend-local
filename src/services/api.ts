import axios from 'axios';
import { PaginationPayload, PaginationParams } from '../types/pagination';

const API_URL = 'https://dummyjson.com';
const JSON_PLACEHOLDER_URL = 'https://jsonplaceholder.typicode.com';

export const dummyApi = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const jsonApi = axios.create({
  baseURL: JSON_PLACEHOLDER_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ✅ Utility function for URL query string construction
export function buildQueryString(params: Record<string, string | number | boolean>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    searchParams.append(key, String(value));
  });
  return searchParams.toString();
}

// ✅ Generic API fetcher with pagination
export async function fetchPaginated<T>(
  endpoint: string,
  params: PaginationParams
): Promise<PaginationPayload<T>> {
  const queryString = buildQueryString({
    limit: params.limit,
    skip: (params.page - 1) * params.limit,
  });
  const response = await dummyApi.get(`${endpoint}?${queryString}`);
  
  // ✅ DummyJSON returns { products: [], total: number, ... }
  // We need to map it to our PaginationPayload structure
  return {
    data: response.data.products || response.data.data || [],
    total: response.data.total || 0,
    skip: response.data.skip || 0,
    limit: response.data.limit || params.limit,
  };
}

// Add token interceptor
dummyApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth-storage');
  if (token) {
    try {
      const parsed = JSON.parse(token);
      const state = parsed.state;
      if (state?.user?.token) {
        config.headers.Authorization = `Bearer ${state.user.token}`;
      }
    } catch (e) {}
  }
  return config;
});

// ============ AUTH API ============
export const authApi = {
  login: async (username: string, password: string) => {
    const response = await dummyApi.post('/auth/login', { username, password });
    return response.data;
  },
};

// ============ PRODUCTS API (Paginated) ============
export const productsApi = {
  getPaginated: async (params: PaginationParams) => {
    return fetchPaginated<any>('/products', params);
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
};