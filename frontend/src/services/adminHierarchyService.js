import axios from 'axios';

const getBaseURL = () => {
  if (import.meta.env.VITE_ADMIN_HIERARCHY_API_URL) {
    return import.meta.env.VITE_ADMIN_HIERARCHY_API_URL;
  }
  if (import.meta.env.VITE_BACKEND_URL) {
    return `${import.meta.env.VITE_BACKEND_URL}/api/admin-hierarchy`;
  }
  if (import.meta.env.VITE_ADMIN_API_URL) {
    return import.meta.env.VITE_ADMIN_API_URL.replace(/\/api\/admin\/?$/, '/api/admin-hierarchy');
  }
  return 'http://localhost:5000/api/admin-hierarchy';
};

const API_URL = getBaseURL();

// Create secure Axios instance
const adminHierarchyAPI = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

// Request Interceptor: Attach token
adminHierarchyAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response Interceptor: Handle expired sessions
adminHierarchyAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      window.location.href = '/superadmin/login';
    }
    return Promise.reject(error);
  }
);

// ===== ADMIN HIERARCHY SERVICES =====

// Get Admin Statistics (for dashboard cards)
export const getAdminStats = async () => {
  const response = await adminHierarchyAPI.get('/stats');
  return response.data;
};

// Get Current User Profile and Permissions
export const getCurrentUserProfile = async () => {
  const response = await adminHierarchyAPI.get('/me');
  return response.data;
};

// Get All Admins (with optional search filter)
export const getAdmins = async (searchQuery = '', filters = {}) => {
  const params = new URLSearchParams();
  if (searchQuery) params.append('search', searchQuery);
  if (filters.role) params.append('role', filters.role);
  if (filters.college_id) params.append('college_id', filters.college_id);
  if (filters.status) params.append('status', filters.status);
  
  const response = await adminHierarchyAPI.get(`/admins?${params.toString()}`);
  return response.data;
};

// Get Single Admin by ID
export const getAdminById = async (id) => {
  const response = await adminHierarchyAPI.get(`/admins/${id}`);
  return response.data;
};

// Create New Admin
export const createAdmin = async (adminData) => {
  const response = await adminHierarchyAPI.post('/admins', adminData);
  return response.data;
};

// Update Admin
export const updateAdmin = async (id, adminData) => {
  const response = await adminHierarchyAPI.put(`/admins/${id}`, adminData);
  return response.data;
};

// Delete Admin
export const deleteAdmin = async (id) => {
  const response = await adminHierarchyAPI.delete(`/admins/${id}`);
  return response.data;
};

// Resend Admin Invitation Link (Upper layer manual resend)
export const resendAdminInvite = async (id) => {
  const response = await adminHierarchyAPI.post(`/admins/${id}/resend-invite`);
  return response.data;
};

export default adminHierarchyAPI;
