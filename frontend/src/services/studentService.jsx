import axios from 'axios';
 
const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000',
});
 
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
 
api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);
 
export const getStudentProfile     = ()       => api.get('/api/student/profile');
export const updateStudentProfile  = (data)   => api.put('/api/student/profile/update', data);
export const getDrives             = ()       => api.get('/api/student/drives');
export const getMyApplications     = ()       => api.get('/api/student/applications');
export const applyToDrive          = (id, data) => api.post(`/api/student/apply/${id}`, data);
export const getNotifications      = ()       => api.get('/api/student/notifications');
export const getNotices            = ()       => api.get('/api/student/notices');
 
export default api;
