import axios from 'axios';

// The Production Backend URL provided by the user
const BACKEND_URL = 'https://visitor-management-system-backend.onrender.com'; // Placeholder - replace with actual if known

// Use Environment Variable if set, otherwise use the Backend URL, fallback to localhost for local dev
const API_URL = (process.env.REACT_APP_API_URL || BACKEND_URL || 'http://localhost:5000').replace(/\/$/, '') + '/api';

console.log("System pointing to API at:", API_URL);

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const loginUser = (credentials) => api.post('/auth/login', credentials);
export const getRoles = () => api.get('/auth/roles');
export const getUsers = () => api.get('/auth/users');
export const createManageUser = (userData) => api.post('/auth/users/create', userData);
export const deleteUser = (id) => api.delete(`/auth/users/${id}`);
export const getVisitors = () => api.get('/visitors/');
export const addVisitor = (data) => api.post('/visitors/add', data);
export const checkinVisitor = (id) => api.post(`/visitors/checkin/${id}`);
export const checkoutVisitor = (id) => api.post(`/visitors/checkout/${id}`);
export const deleteVisitor = (id) => api.delete(`/visitors/${id}`);
export const getStats = () => api.get('/stats/summary');

export default api;
