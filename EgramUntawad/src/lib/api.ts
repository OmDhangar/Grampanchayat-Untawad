import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { Import } from "lucide-react";
import { off } from "process";
import { toast } from "sonner";

const isLocalHost = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const defaultBaseURL = isLocalHost ? "http://localhost:8000/api" : "https://api.grampanchayatuntawad.com/api";
// Create axios instance with base URL
export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || defaultBaseURL,
  withCredentials: true,
  timeout: 80000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Global refresh retry counter
let refreshRetryCount = 0;

// Request interceptor to add token to all requests
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("accessToken");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => {
    // Show success toast for successful submissions (201 status)
    if ((response.status === 200 || response.status === 201) && response.config.method === "post") {
      const successMessage = response.data?.message || "Operation completed successfully";
      toast.success(successMessage);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized or 400 Bad Request - Token refresh logic
    if (
      (error.response?.status === 401 || error.response?.status === 400) &&
      !originalRequest._retry &&
      refreshRetryCount < 3
    ) {
      originalRequest._retry = true;
      refreshRetryCount += 1;

      try {
        // Refresh token call using cookies (no body required)
        const response = await apiClient.post(
          "/users/refresh-token",
          {},
          { withCredentials: true }
        );

        const { accessToken } = response.data.data;
        localStorage.setItem("accessToken", accessToken);

        // Reset retry counter on successful refresh
        refreshRetryCount = 0;

        // Retry original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Clear tokens and redirect on failure
        refreshRetryCount = 0;
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        toast.error("Session expired. Please login again.");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    // Global error toast handling for all other errors
    if (error.response) {
      // Extract error message from backend's ApiResponse structure
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        `Error: ${error.response.status} - ${error.response.statusText}`;

      // Show error toast (skip for 401/400 as they're handled above)
      if (error.response.status !== 401 && error.response.status !== 400) {
        toast.error(errorMessage);
      }
    } else if (error.request) {
      // Network error - no response received
      toast.error("Network error. Please check your internet connection.");
    } else {
      // Something else happened
      toast.error(error.message || "An unexpected error occurred");
    }

    // Reject if not 401/400 or retry limit exceeded
    return Promise.reject(error);
  }
);

// Blog API functions
export const blogAPI = {
  // Fetch all blogs with optional filtering
  getAll: async (category?: string) => {
    try {
      const response = await apiClient.get("/blogs", {
        params: category ? { category } : {},
      });
      const payload = response.data;
      // Normalize backend responses which may be: Array, { blogs: [...] }, { data: [...] }, or { success: true, blogs: [...] }
      if (Array.isArray(payload)) return payload;
      if (payload?.blogs && Array.isArray(payload.blogs)) return payload.blogs;
      if (payload?.data && Array.isArray(payload.data)) return payload.data;
      // fallback to empty array
      return [];
    } catch (error) {
      console.error("Error fetching blogs:", error);
      throw error;
    }
  },

  // Fetch single blog by ID
  getById: async (id: string) => {
    try {
      const response = await apiClient.get(`/blogs/${id}`);
      const payload = response.data;
      // Normalize possible shapes: { data: blog } or blog
      if (payload?.data) return payload.data;
      return payload;
    } catch (error) {
      console.error(`Error fetching blog ${id}:`, error);
      throw error;
    }
  },

  // Fetch blogs by category
  getByCategory: async (category: string) => {
    try {
      const response = await apiClient.get(`/blogs/category/${category}`);
      const payload = response.data;
      if (Array.isArray(payload)) return payload;
      if (payload?.blogs && Array.isArray(payload.blogs)) return payload.blogs;
      if (payload?.data && Array.isArray(payload.data)) return payload.data;
      return [];
    } catch (error) {
      console.error(`Error fetching blogs for category ${category}:`, error);
      throw error;
    }
  },
};

export default apiClient;

