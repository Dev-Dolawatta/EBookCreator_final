import axios from "axios";

// Using environment variable or default local backend
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

const axiosConfig = axios.create({
    baseURL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Request interceptor to add token
axiosConfig.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default axiosConfig;
