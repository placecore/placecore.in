import axios from 'axios';

const BASE_URL = import.meta.env.VITE_BACKEND_URL;

// ── Axios instance 
const tpoAPI = axios.create({
  baseURL: BASE_URL,
});

// Auto-attach token to every request
tpoAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-redirect to login if token expired
tpoAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/tpo/login';
    }
    return Promise.reject(error);
  }
);

// ── Students 
export const getStudents = async () => {
  const res = await tpoAPI.get('/api/tpo/get-students');
  return res.data;
};

export const addStudent = async (studentData) => {
  const res = await tpoAPI.post('/api/tpo/add-student', studentData);
  return res.data;
};

export const deleteStudent = async (id) => {
  const res = await tpoAPI.delete(`/api/tpo/delete-student/${id}`);
  return res.data;
};

// ── Drives
export const getDrives = async () => {
  const res = await tpoAPI.get('/api/tpo/get-drives');
  return res.data;
};

export const addDrive = async (driveData) => {
  const res = await tpoAPI.post('/api/tpo/add-drive', driveData);
  return res.data;
};

export const deleteDrive = async (id) => {
  const res = await tpoAPI.delete(`/api/tpo/delete-drive/${id}`);
  return res.data;
};