import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('user_token') || localStorage.getItem('admin_token');
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
});

// Handle response errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user_token');
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// AUTH SERVICES
export const authService = {
  register: (name: string, email: string, password: string, phone: string) =>
    apiClient.post('/auth/register', { name, email, password, phone }),
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  verify: () => apiClient.get('/auth/verify'),
  logout: () => apiClient.post('/auth/logout')
};

// ADMIN AUTH SERVICES
export const adminAuthService = {
  login: (email: string, password: string) =>
    apiClient.post('/admin/auth/login', { email, password }),
  verify: () => apiClient.get('/admin/auth/verify'),
  logout: () => apiClient.post('/admin/auth/logout')
};

// PRODUCT SERVICES
export const productService = {
  getAll: (page = 1, limit = 12, category?: string, search?: string) =>
    apiClient.get('/products', { params: { page, limit, category, search } }),
  getById: (id: string) => apiClient.get(`/products/${id}`),
  create: (data: any) => apiClient.post('/products', data),
  update: (id: string, data: any) => apiClient.put(`/products/${id}`, data),
  delete: (id: string) => apiClient.delete(`/products/${id}`)
};

// ORDER SERVICES
export const orderService = {
  create: (data: any) => apiClient.post('/orders', data),
  getMyOrders: () => apiClient.get('/orders/user/my-orders'),
  getAll: (status?: string, page = 1, limit = 10) =>
    apiClient.get('/orders', { params: { status, page, limit } }),
  getById: (id: string) => apiClient.get(`/orders/${id}`),
  updateStatus: (id: string, data: any) => apiClient.put(`/orders/${id}/status`, data),
  updatePayment: (id: string, data: any) => apiClient.put(`/orders/${id}/payment`, data)
};

export default apiClient;
