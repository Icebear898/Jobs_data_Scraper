import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const message = error.response?.data?.detail || error.message || 'An error occurred';
    console.error('API Error:', message);
    return Promise.reject(new Error(message));
  }
);

// API functions
export const startScraping = async (data) => {
  const response = await api.post('/api/scrape/start', data);
  return response.data;
};

export const fetchJobStatus = async (jobId) => {
  const response = await api.get(`/api/scrape/status/${jobId}`);
  return response.data;
};

export const fetchJobResults = async (jobId) => {
  const response = await api.get(`/api/scrape/results/${jobId}`);
  return response.data;
};

export const downloadResults = async (jobId, format = 'json') => {
  const response = await api.get(`/api/scrape/download/${jobId}?format=${format}`, {
    responseType: 'blob',
  });
  return response.data;
};

export const fetchJobs = async () => {
  const response = await api.get('/api/jobs');
  return response.data;
};

export const deleteJob = async (jobId) => {
  const response = await api.delete(`/api/scrape/${jobId}`);
  return response.data;
};

export const searchJobsByDomain = async (data) => {
  const response = await api.post('/api/jobs/search', data);
  return response.data;
};

export const searchNaukriJobs = async (data) => {
  const response = await api.post('/api/jobs/search/naukri', data);
  return response.data;
};

export const searchJobsMultiSource = async (data) => {
  const response = await api.post('/api/jobs/search/multi-source', data);
  return response.data;
};

export const searchNaukriJobsMultiPage = async (data) => {
  const response = await api.post('/api/jobs/search/naukri/pages', data);
  return response.data;
};

export default api;
