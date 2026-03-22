import axios from 'axios';

// This is the base URL for all API calls
// All requests will automatically go to Django backend
const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default API;