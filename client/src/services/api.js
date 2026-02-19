import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach token to every request
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Resumes
export const getResumes = () => API.get('/resumes');
export const getResume = (id) => API.get(`/resumes/${id}`);
export const createResume = (data) => API.post('/resumes', data);
export const updateResume = (id, data) => API.put(`/resumes/${id}`, data);
export const deleteResume = (id) => API.delete(`/resumes/${id}`);
export const generateShareLink = (id, data) => API.post(`/resumes/${id}/share`, data);
export const getPublicResume = (shareId) => API.get(`/resumes/share/${shareId}`);
export const verifySharePin = (shareId, pin) => API.post(`/resumes/share/${shareId}/verify`, { pin });

// AI
export const enhanceSummary = (data) => API.post('/ai/enhance-summary', data);
export const enhanceExperience = (data) => API.post('/ai/enhance-experience', data);
export const parseResumeAI = (data) => API.post('/ai/parse-resume', data);

// Upload
export const uploadResumePDF = (formData) =>
    API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

export default API;
