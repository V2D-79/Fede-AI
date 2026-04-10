import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      
      if (status === 401) {
        localStorage.removeItem('access_token');
        window.location.href = '/login';
      }
      
      if (status === 429) {
        console.warn('Rate limited. Please wait.');
      }
      
      return Promise.reject({
        status,
        message: data?.error || data?.detail || 'Something went wrong',
      });
    }
    
    if (error.code === 'ECONNABORTED') {
      return Promise.reject({
        status: 408,
        message: 'Request timed out. Please try again.',
      });
    }
    
    return Promise.reject({
      status: 0,
      message: 'Network error. Please check your connection.',
    });
  }
);

// API Methods
export const analyzeNews = (data) => {
  const formData = new FormData();
  formData.append('type', data.type);
  if (data.type === 'text') {
    formData.append('content', data.content);
  } else {
    formData.append('image', data.image);
  }
  return api.post('/api/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
};

export const getAnalysis = (id) => api.get(`/api/analyze/${id}`);

export const detectDeepfake = (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  return api.post('/api/deepfake', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
};

export const reportNews = (data) => api.post('/api/report', data);

export const getTrending = (params = {}) =>
  api.get('/api/trending', { params });

export const sendChatMessage = (message) =>
  api.post('/api/chat', { message });

export const forgotPassword = (email) =>
  api.post('/api/auth/forgot-password', { email });

export const verifyOtp = (email, otp) =>
  api.post('/api/auth/verify-otp', { email, otp });

export const resetPassword = (resetToken, newPassword) =>
  api.post('/api/auth/reset-password', {
    reset_token: resetToken,
    new_password: newPassword,
  });

export const downloadReport = (id, type = 'full') =>
  api.get(`/api/download/${type}/${id}`, { responseType: 'blob' });

export default api;
