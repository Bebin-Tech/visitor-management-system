import axios from 'axios';

// The actual link to your Python server on Render
const BACKEND_URL = 'https://visitor-management-system-1-17rd.onrender.com';

// Clean the URL and ensure it ends with /api
const getApiUrl = () => {
    const base = process.env.REACT_APP_API_URL || BACKEND_URL || 'http://localhost:5000';
    return base.replace(/\/$/, '') + '/api';
};

const API_URL = getApiUrl();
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
