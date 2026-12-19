import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', withCredentials: true, headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' } });
export const messageOf = error => error?.response?.data?.message || 'Something went wrong. Please try again.';
export default api;
