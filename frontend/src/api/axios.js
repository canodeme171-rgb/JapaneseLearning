import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // URL của backend Node.js
  headers: {
    "Content-Type": "application/json",
  },
});

// Nếu có token trong localStorage thì tự động thêm vào header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
