import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { profileApi } from "../services/profileApi";

const THEME_STORAGE_KEY = "habitverse-theme";

const ThemeContext = createContext({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
  isDark: true,
});

export const getInitialTheme = () => {
  try {
    const saved =
      localStorage.getItem(THEME_STORAGE_KEY) ||
      localStorage.getItem("habit_tracker_theme");
    if (saved === "light" || saved === "dark") {
      return saved;
    }
    const savedSettings = localStorage.getItem("habit_tracker_settings");
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      if (parsed.theme === "light" || parsed.theme === "dark") {
        return parsed.theme;
      }
    }
  } catch (e) {
    console.warn("Unable to read initial theme from storage:", e);
  }
  return "dark";
};

export const applyThemeToDOM = (themeVal) => {
  const activeTheme = themeVal === "light" ? "light" : "dark";
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(activeTheme);
  root.setAttribute("data-theme", activeTheme);
  if (document.body) {
    document.body.setAttribute("data-theme", activeTheme);
  }
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(getInitialTheme);

  // Apply to DOM whenever theme state changes
  useEffect(() => {
    applyThemeToDOM(theme);
  }, [theme]);

  // Immediate global theme changer + localStorage updater + background API sync
  const setTheme = useCallback((newTheme) => {
    const validTheme = newTheme === "light" ? "light" : "dark";
    setThemeState(validTheme);
    applyThemeToDOM(validTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, validTheme);
      localStorage.setItem("habit_tracker_theme", validTheme);
      const savedSettings = localStorage.getItem("habit_tracker_settings");
      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings);
          parsed.theme = validTheme;
          localStorage.setItem("habit_tracker_settings", JSON.stringify(parsed));
        } catch (e) {}
      }
    } catch (err) {
      console.warn("Unable to write theme to localStorage:", err);
    }

    // Sync to backend if authenticated (non-blocking fallback)
    const token = localStorage.getItem("habit_tracker_token");
    if (token) {
      profileApi.updateSettings({ theme: validTheme }).catch((err) => {
        console.warn("Background theme sync to server failed, using local storage fallback:", err);
      });
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        isDark: theme === "dark",
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

export default ThemeContext;
