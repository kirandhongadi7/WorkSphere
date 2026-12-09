import axios from "axios";
//https://work-sphere-hazel-two.vercel.app/
const axiosInstance = axios.create({
  baseURL: "https://work-sphere-hazel-two.vercel.app",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token from localStorage to every outgoing request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
