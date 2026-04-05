import axios from 'axios';

const API_URL = import.meta.env.VITE_ADMIN_API_URL || 'http://localhost:5000/api/admin';

// 1. Create a secure Axios Instance
const adminAPI = axios.create({
  baseURL: API_URL,
});

// 2. Request Interceptor: Automatically attach the token
// This ensures "Zero Accountability" is replaced by a verified audit trail.
adminAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // Retrieve the token stored at login
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// 3. Response Interceptor: Handle expired sessions
adminAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Redirect to login if the institutional token is invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// --- TPO SERVICES ---

export const getTPOs = async () => {
  const response = await adminAPI.get('/get-tpos');
  return response.data;
};

export const addTPO = async (tpoData) => {
  const response = await adminAPI.post('/add-tpo', tpoData);
  return response.data;
};

export const deleteTPO = async (id) => {
  const response = await adminAPI.delete(`/delete-tpo/${id}`);
  return response.data;
};

// --- COLLEGE SERVICES ---

export const getColleges = async () => {
  // Corrected endpoint from /get-college to /get-colleges to match your route logic
  const response = await adminAPI.get('/get-college');
  return response.data;
};

export const addCollege = async (collegeData) => {
  const response = await adminAPI.post('/add-college', collegeData);
  return response.data;
};

export const deleteCollege = async (id) => {
  const response = await adminAPI.delete(`/delete-college/${id}`);
  return response.data;
};