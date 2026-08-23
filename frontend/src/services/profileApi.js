import axios from "axios";

// Derive API Base and Server Base URL
const rawApiUrl = import.meta.env.VITE_API_URL || "";
const apiBase = rawApiUrl ? `${rawApiUrl.replace(/\/+$/, "")}/api` : "/api";
const serverBase = rawApiUrl ? rawApiUrl.replace(/\/+$/, "") : "";

const api = axios.create({
  baseURL: apiBase,
});

// Intercept requests to inject JWT token and handle multipart
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("habit_tracker_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept responses for auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (window.location.pathname !== "/login" && window.location.pathname !== "/register") {
        localStorage.removeItem("habit_tracker_token");
        localStorage.removeItem("habit_tracker_user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Helper to convert relative avatar paths into full URLs with cache busting
 */
export const resolveAvatarUrl = (avatarPath, cacheBust = "") => {
  if (!avatarPath) return "";
  if (avatarPath.startsWith("http://") || avatarPath.startsWith("https://") || avatarPath.startsWith("data:")) {
    return avatarPath;
  }
  // Relative upload path, e.g. /uploads/profile/...
  const cleanPath = avatarPath.startsWith("/") ? avatarPath : `/${avatarPath}`;
  const fullUrl = serverBase ? `${serverBase}${cleanPath}` : cleanPath;
  return cacheBust ? `${fullUrl}?v=${encodeURIComponent(cacheBust)}` : fullUrl;
};

export const profileApi = {
  /**
   * GET /api/profile - Fetch current user profile and basic stats
   */
  getProfile: () => api.get("/profile"),

  /**
   * PUT /api/profile - Update full name, email address, bio, avatar
   */
  updateProfile: (data) => api.put("/profile", data),

  /**
   * POST /api/profile/avatar - Upload profile image file (JPEG, PNG, WEBP <= 5MB)
   */
  uploadAvatar: (formData) => api.post("/profile/avatar", formData),

  /**
   * DELETE /api/profile/avatar - Remove profile avatar and restore default
   */
  deleteAvatar: () => api.delete("/profile/avatar"),

  /**
   * PUT /api/profile/password - Change password securely
   */
  changePassword: (data) => api.put("/profile/password", data),

  /**
   * GET /api/profile/statistics - Fetch live calculated XP, level, checkins, streaks
   */
  getProfileStatistics: () => api.get("/profile/statistics"),

  /**
   * GET /api/settings - Retrieve user preference settings
   */
  getSettings: () => api.get("/settings"),

  /**
   * PUT /api/settings - Update preferences (theme, formats, reminders)
   */
  updateSettings: (data) => api.put("/settings", data),
};

export default profileApi;
