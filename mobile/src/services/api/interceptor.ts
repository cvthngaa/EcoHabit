import { api } from './api';
import { getToken, logout } from '../../store/auth.store';

// REQUEST
api.interceptors.request.use(
 async (config) => {
 const token = await getToken();

 if (token) {
 config.headers.set('Authorization', `Bearer ${token}`);
 }

 return config;
 },
 (error) => Promise.reject(error)
);

// RESPONSE
api.interceptors.response.use(
 (response) => {
 return response;
 },
 async (error) => {
 if (error.response?.status === 401) {
 await logout();
 }

 return Promise.reject(error);
 }
);

export default api;
