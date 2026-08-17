import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject the Clerk session JWT on every request
api.interceptors.request.use(async (config) => {
  try {
    // Access Clerk from window if available (since the Clerk SDK mounts it globally)
    if (window.Clerk?.session) {
      const token = await window.Clerk.session.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch (error) {
    console.error('Error fetching auth token in api interceptor:', error);
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
