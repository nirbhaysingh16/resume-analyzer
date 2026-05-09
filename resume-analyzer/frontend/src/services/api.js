import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
  timeout: 90000, // 90s — AI calls can take time
});

// Response interceptor for consistent error messages
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "An unexpected error occurred";
    return Promise.reject(new Error(message));
  }
);

export const resumeAPI = {
  /** Analyze a new resume */
  analyze: (content) => api.post("/resume", { content }),

  /** Get paginated list of all resumes */
  getAll: (page = 1, limit = 10) =>
    api.get("/resume", { params: { page, limit } }),

  /** Get a single resume by ID */
  getById: (id) => api.get(`/resume/${id}`),

  /** Update resume content and re-analyze */
  update: (id, content) => api.patch(`/resume/${id}`, { content }),

  /** Delete a resume */
  delete: (id) => api.delete(`/resume/${id}`),
};

export default api;
