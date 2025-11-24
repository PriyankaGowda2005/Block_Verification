import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Courses API
export const coursesAPI = {
  getAll: () => api.get('/courses'),
  getById: (id) => api.get(`/courses/${id}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
};

// Students API
export const studentsAPI = {
  getAll: () => api.get('/students'),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  enroll: (studentId, courseId) => api.post(`/students/${studentId}/enroll`, { courseId }),
  complete: (studentId, courseId) => api.post(`/students/${studentId}/complete`, { courseId }),
  getCertificates: (studentId) => api.get(`/students/${studentId}/certificates`),
};

// Certificates API
export const certificatesAPI = {
  getAll: () => api.get('/certificates'),
  getById: (id) => api.get(`/certificates/${id}`),
  getByCertificateId: (certificateId) => api.get(`/certificates/by-id/${certificateId}`),
  generate: (data) => api.post('/certificates/generate', data),
  verify: (certificateId, hash) => api.get(`/certificates/verify/${certificateId}`, { params: { hash } }),
  verifyUpload: (data) => api.post('/certificates/verify-upload', data),
  download: (id) => {
    const url = `${API_URL}/certificates/download/${id}`;
    window.open(url, '_blank');
  },
};

export default api;

