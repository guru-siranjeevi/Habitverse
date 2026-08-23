import React, { createContext, useContext, useState, useEffect } from "react";
import { authApi, profileApi } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("habit_tracker_theme");
      if (saved === "light" || saved === "dark") return saved;
      const savedSettings = localStorage.getItem("habit_tracker_settings");
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.theme === "light" || parsed.theme === "dark") return parsed.theme;
      }
    } catch (e) {}
    return "dark";
  });

  const [settings, setSettings] = useState(() => {
    try {
      const savedSettings = localStorage.getItem("habit_tracker_settings");
      if (savedSettings) return JSON.parse(savedSettings);
    } catch (e) {}
    return {
      theme: "dark",
      notification_enabled: true,
      reminder_enabled: true,
      time_format: "12h",
      date_format: "YYYY-MM-DD",
    };
  });

  const [token, setToken] = useState(localStorage.getItem("habit_tracker_token") || null);
  const [isLoading, setIsLoading] = useState(true);

  // Apply theme to HTML root, body, and localStorage
  const applyThemeToDOM = (themeVal) => {
    const activeTheme = themeVal === "light" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(activeTheme);
    root.setAttribute("data-theme", activeTheme);
    if (document.body) {
      document.body.setAttribute("data-theme", activeTheme);
    }
    localStorage.setItem("habit_tracker_theme", activeTheme);
  };

  useEffect(() => {
    applyThemeToDOM(theme);
  }, [theme]);

  const setPreviewTheme = (themeVal) => {
    const activeTheme = themeVal === "light" ? "light" : "dark";
    setTheme(activeTheme);
    applyThemeToDOM(activeTheme);
  };

  // Load current user session on mount
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem("habit_tracker_token");
      const savedUser = localStorage.getItem("habit_tracker_user");
      const savedSettings = localStorage.getItem("habit_tracker_settings");

      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings);
          setSettings(parsed);
          if (parsed.theme) {
            setTheme(parsed.theme);
            applyThemeToDOM(parsed.theme);
          }
        } catch (e) {
          console.warn("Unable to parse cached settings:", e);
        }
      }

      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.warn("Unable to parse cached user:", e);
        }
      }

      if (savedToken) {
        try {
          const res = await authApi.getMe();
          if (res.data?.success) {
            const freshUser = res.data.data.user;
            setUser(freshUser);
            localStorage.setItem("habit_tracker_user", JSON.stringify(freshUser));
            if (res.data.data.settings) {
              const freshSettings = res.data.data.settings;
              setSettings(freshSettings);
              if (freshSettings.theme) {
                setTheme(freshSettings.theme);
                applyThemeToDOM(freshSettings.theme);
              }
              localStorage.setItem("habit_tracker_settings", JSON.stringify(freshSettings));
            }
          }
        } catch (err) {
          console.error("Auth initialization failed:", err);
          logout();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    if (res.data?.success) {
      const { user: userData, settings: userSettings, token: authToken } = res.data.data;
      setUser(userData);
      if (userSettings) setSettings(userSettings);
      setToken(authToken);
      localStorage.setItem("habit_tracker_token", authToken);
      localStorage.setItem("habit_tracker_user", JSON.stringify(userData));
      return { success: true };
    }
    return { success: false, message: res.data?.message || "Login failed" };
  };

  const register = async (name, email, password) => {
    const res = await authApi.register({ name, email, password });
    if (res.data?.success) {
      const { user: userData, settings: userSettings, token: authToken } = res.data.data;
      setUser(userData);
      if (userSettings) setSettings(userSettings);
      setToken(authToken);
      localStorage.setItem("habit_tracker_token", authToken);
      localStorage.setItem("habit_tracker_user", JSON.stringify(userData));
      return { success: true };
    }
    return { success: false, message: res.data?.message || "Registration failed" };
  };

  const logout = () => {
    try {
      authApi.logout().catch(() => {});
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem("habit_tracker_token");
      localStorage.removeItem("habit_tracker_user");
    }
  };

  const updateProfileData = async (data) => {
    if (data && (data.id || data.email || data.avatar || data.avatar_url) && !data.current_password) {
      setUser((prev) => {
        const merged = { ...prev, ...data };
        localStorage.setItem("habit_tracker_user", JSON.stringify(merged));
        return merged;
      });
      return { success: true, user: data };
    }
    const res = await profileApi.updateProfile(data);
    if (res.data?.success) {
      const updated = res.data.data;
      setUser((prev) => {
        const merged = { ...prev, ...updated };
        localStorage.setItem("habit_tracker_user", JSON.stringify(merged));
        return merged;
      });
      return { success: true, user: updated };
    }
    return { success: false, message: res.data?.message };
  };

  const updateUserSettings = async (data) => {
    if (data?.theme) {
      setTheme(data.theme);
      applyThemeToDOM(data.theme);
    }
    const res = await profileApi.updateSettings(data);
    if (res.data?.success) {
      const updated = res.data.settings || res.data.data;
      setSettings(updated);
      if (updated.theme) {
        setTheme(updated.theme);
        applyThemeToDOM(updated.theme);
      }
      localStorage.setItem("habit_tracker_settings", JSON.stringify(updated));
      return { success: true, settings: updated };
    }
    return { success: false, message: res.data?.message };
  };

  const toggleTheme = async () => {
    const newTheme = theme === "light" ? "dark" : "light";
    return updateUserSettings({ theme: newTheme });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
        theme,
        setPreviewTheme,
        toggleTheme,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfileData,
        updateUserSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
