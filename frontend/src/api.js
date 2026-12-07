import axios from 'axios';
export const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const api = axios.create({ baseURL: baseURL + '/api/v1' });
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = 'Bearer ' + token;
    return config;
});
api.interceptors.response.use(response => response, error => {
    if (error.response?.status === 401 && !error.config.url.includes('/user/login')) {
        localStorage.removeItem('token');
        window.location.replace('/login');
    }
    return Promise.reject(error);
});
export function message(error) { return error.response?.data?.message || 'Unable to connect to the server'; }
export default api;
