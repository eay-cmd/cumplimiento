import axios from 'axios';

const api = axios.create({
    // In production (behind Nginx), we use relative '/api' which proxies to backend.
    // In dev (vite), we can set VITE_API_URL or rely on vite proxy (if configured) or just use full URL.
    baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Add a request interceptor to include the auth token in headers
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

export default api;
