/**
 * UserThemeContext.jsx
 * Dark / Light mode system for the entire User Panel.
 * Mirrors the AdminThemeContext pattern for consistency.
 *
 * - Persists to localStorage under key "user_theme"
 * - Detects system preference on first visit
 * - Sets data-user-theme attribute on <html> for CSS scoping
 * - Exports: UserThemeProvider, useUserTheme, useUserThemeStyles
 */
import { createContext, useContext, useState, useEffect } from "react";

const UserThemeContext = createContext(null);

const STORAGE_KEY = "user_theme";

export function UserThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // 1. Saved preference
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    // 2. System preference on first visit
    if (window.matchMedia?.("(prefers-color-scheme: light)").matches) return "light";
    return "dark"; // default
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, theme);
    // Drive CSS via data attribute on <html> — enables CSS-level theme switching
    document.documentElement.setAttribute("data-user-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const isDark = theme === "dark";

  return (
    <UserThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </UserThemeContext.Provider>
  );
}

export function useUserTheme() {
  const ctx = useContext(UserThemeContext);
  if (!ctx) return { theme: "dark", isDark: true, toggleTheme: () => {} };
  return ctx;
}

/**
 * Returns a theme-aware style token object for User Panel components.
 * Usage: const s = useUserThemeStyles();
 */
export function useUserThemeStyles() {
  const { isDark } = useUserTheme();
  return {
    // ── Backgrounds ──────────────────────────────────────────────
    appBg:       isDark ? "#020817"                    : "#f0f4f8",
    sidebar:     isDark ? "rgba(9,14,30,0.97)"         : "rgba(255,255,255,0.98)",
    navbar:      isDark ? "rgba(2,8,23,0.90)"          : "rgba(255,255,255,0.93)",
    card:        isDark ? "rgba(13,20,40,0.88)"        : "#ffffff",
    cardHover:   isDark ? "rgba(18,28,52,0.95)"        : "#f8fafc",
    input:       isDark ? "rgba(15,23,42,0.8)"         : "#f8fafc",
    row:         isDark ? "rgba(255,255,255,0.025)"    : "rgba(0,0,0,0.02)",
    rowHover:    isDark ? "rgba(255,255,255,0.05)"     : "rgba(0,0,0,0.04)",
    // ── Borders ──────────────────────────────────────────────────
    border:      isDark ? "rgba(6,182,212,0.12)"       : "rgba(0,0,0,0.09)",
    borderFocus: "#06b6d4",
    divider:     isDark ? "rgba(255,255,255,0.06)"     : "rgba(0,0,0,0.08)",
    // ── Text — WCAG AA compliant ──────────────────────────────────
    text:        isDark ? "#f8fafc"   : "#0f172a",
    subtext:     isDark ? "#94a3b8"   : "#374151",
    muted:       isDark ? "#64748b"   : "#6b7280",
    label:       isDark ? "#cbd5e1"   : "#374151",
    // ── Accents ──────────────────────────────────────────────────
    primary:      "#06b6d4",
    primaryGlow:  "rgba(6,182,212,0.15)",
    accent:       isDark ? "#22d3ee"  : "#0891b2",
    // ── Shadows ───────────────────────────────────────────────────
    shadow:      isDark ? "0 8px 32px rgba(0,0,0,0.5)"   : "0 4px 20px rgba(0,0,0,0.08)",
    shadowLg:    isDark ? "0 24px 64px rgba(0,0,0,0.65)" : "0 8px 32px rgba(0,0,0,0.12)",
    // ── Navbar specific ────────────────────────────────────────────
    navbarBorder: isDark ? "rgba(6,182,212,0.10)"         : "rgba(0,0,0,0.08)",
    // ── Sidebar specific ────────────────────────────────────────────
    sidebarBorder: isDark ? "rgba(6,182,212,0.12)"        : "rgba(0,0,0,0.09)",
    // ── Theme flag ────────────────────────────────────────────────
    isDark,
  };
}
