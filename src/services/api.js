import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const serviceAPI = {
  createService: (data) => api.post('/services', data),
  getAllServices: () => api.get('/services'),
};

export const bookingAPI = {
  getBookings: () => api.get('/bookings'),
  createBooking: (data) => api.post('/bookings', data),
  cancelBooking: (id) => api.patch(`/bookings/${id}/cancel`),
  completeBooking: (id, data) => api.patch(`/bookings/${id}/complete`, data),
};

export default api;
