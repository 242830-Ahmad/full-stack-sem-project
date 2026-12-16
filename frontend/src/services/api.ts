import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export function resolveImageUrl(url?: string): string {
  if (!url) {
    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return `${SERVER_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('relovo_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';
    const formatted = Array.isArray(message) ? message.join(', ') : message;
    return Promise.reject(new Error(formatted));
  },
);

export const authApi = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    location?: string;
    phone?: string;
  }) => api.post('/auth/register', payload).then((r) => r.data.data),
  login: (payload: { email: string; password: string }) =>
    api.post('/auth/login', payload).then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
};

export const usersApi = {
  getProfile: () => api.get('/users/profile').then((r) => r.data.data),
  updateProfile: (payload: Record<string, string>) =>
    api.patch('/users/profile', payload).then((r) => r.data.data),
  getPublicSeller: (id: string) =>
    api.get(`/users/${id}`).then((r) => r.data.data),
};

export const categoriesApi = {
  getAll: () => api.get('/categories').then((r) => r.data.data),
  getBySlug: (slug: string) =>
    api.get(`/categories/${slug}`).then((r) => r.data.data),
};

export const productsApi = {
  getAll: (params?: Record<string, string | number | undefined>) =>
    api.get('/products', { params }).then((r) => r.data.data),
  getMy: (status?: string) =>
    api.get('/products/my', { params: { status } }).then((r) => r.data.data),
  getById: (id: string) => api.get(`/products/${id}`).then((r) => r.data.data),
  create: (payload: Record<string, unknown>) =>
    api.post('/products', payload).then((r) => r.data),
  update: (id: string, payload: Record<string, unknown>) =>
    api.patch(`/products/${id}`, payload).then((r) => r.data),
  remove: (id: string) => api.delete(`/products/${id}`).then((r) => r.data),
  uploadImages: (files: FileList | File[]) => {
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('images', f));
    return api
      .post('/products/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data as string[]);
  },
};

export const wishlistApi = {
  getAll: () => api.get('/wishlist').then((r) => r.data.data),
  add: (productId: string) =>
    api.post(`/wishlist/${productId}`).then((r) => r.data),
  remove: (productId: string) =>
    api.delete(`/wishlist/${productId}`).then((r) => r.data),
};

export const offersApi = {
  create: (payload: {
    productId: string;
    offeredPrice: number;
    message?: string;
  }) => api.post('/offers', payload).then((r) => r.data),
  getSent: () => api.get('/offers/sent').then((r) => r.data.data),
  getReceived: () => api.get('/offers/received').then((r) => r.data.data),
  respond: (
    id: string,
    payload: { action: string; counterPrice?: number; note?: string },
  ) => api.patch(`/offers/${id}/respond`, payload).then((r) => r.data),
};

export const messagesApi = {
  getConversations: () =>
    api.get('/messages/conversations').then((r) => r.data.data),
  getMessages: (conversationId: string) =>
    api.get(`/messages/${conversationId}`).then((r) => r.data.data),
  send: (payload: {
    conversationId?: string;
    productId?: string;
    recipientId?: string;
    content: string;
  }) => api.post('/messages', payload).then((r) => r.data.data),
};

export const reviewsApi = {
  create: (payload: { productId: string; rating: number; comment: string }) =>
    api.post('/reviews', payload).then((r) => r.data),
  getBySeller: (sellerId: string) =>
    api.get(`/reviews/seller/${sellerId}`).then((r) => r.data.data),
};

export const reportsApi = {
  create: (payload: {
    targetType: 'product' | 'user';
    reportedProductId?: string;
    reportedUserId?: string;
    reason: string;
    description: string;
  }) => api.post('/reports', payload).then((r) => r.data),
};

export const contactApi = {
  submit: (payload: { name: string; email: string; message: string }) =>
    api.post('/contact', payload).then((r) => r.data),
};

export const analyticsApi = {
  getMyDashboard: () =>
    api.get('/analytics/my-dashboard').then((r) => r.data.data),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data.data),
  getAnalytics: () => api.get('/admin/analytics').then((r) => r.data.data),
  getUsers: (params?: { search?: string; status?: string }) =>
    api.get('/admin/users', { params }).then((r) => r.data.data),
  updateUserStatus: (id: string, payload: { status?: string; role?: string }) =>
    api.patch(`/admin/users/${id}/status`, payload).then((r) => r.data),
  getProducts: (params?: { status?: string; search?: string }) =>
    api.get('/admin/products', { params }).then((r) => r.data.data),
  updateProductStatus: (
    id: string,
    payload: { status?: string; isFeatured?: boolean; moderationNote?: string },
  ) => api.patch(`/admin/products/${id}/status`, payload).then((r) => r.data),
  getReports: (status?: string) =>
    api.get('/admin/reports', { params: { status } }).then((r) => r.data.data),
  updateReport: (id: string, payload: { status: string; adminNote?: string }) =>
    api.patch(`/admin/reports/${id}`, payload).then((r) => r.data),
  getContacts: () => api.get('/admin/contacts').then((r) => r.data.data),
  markContactReviewed: (id: string) =>
    api.patch(`/admin/contacts/${id}`).then((r) => r.data),
};

export default api;
