import { createContext, useContext, useState, useEffect } from "react";

const AdminThemeContext = createContext(null);

export function AdminThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("admin_theme") || "dark";
  });

  useEffect(() => {
    localStorage.setItem("admin_theme", theme);
    // Apply to root for CSS variable switching
    document.documentElement.setAttribute("data-admin-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const isDark = theme === "dark";

  return (
    <AdminThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const ctx = useContext(AdminThemeContext);
  // Return safe defaults instead of throwing — prevents black screen on provider miss
  if (!ctx) return { theme: "dark", isDark: true, toggleTheme: () => {} };
  return ctx;
}

/** Returns a theme-aware style object for a given property set.
 *  Usage: const s = useThemeStyles(); s.card, s.bg, s.border, s.text, s.subtext
 */
export function useThemeStyles() {
  const { isDark } = useAdminTheme();
  return {
    // ── Backgrounds ──────────────────────────────────────────────
    appBg:     isDark ? "#060c1a"               : "#f1f5f9",
    sidebar:   isDark ? "rgba(8,13,28,0.98)"    : "#ffffff",
    navbar:    isDark ? "rgba(8,13,28,0.96)"    : "rgba(255,255,255,0.96)",
    card:      isDark ? "rgba(13,20,40,0.92)"   : "#ffffff",
    cardHover: isDark ? "rgba(18,28,52,0.96)"   : "#f8fafc",
    input:     isDark ? "rgba(10,16,32,0.92)"   : "#f8fafc",
    row:       isDark ? "rgba(255,255,255,0.025)": "rgba(0,0,0,0.015)",
    rowHover:  isDark ? "rgba(255,255,255,0.05)": "rgba(0,0,0,0.035)",
    tableHead: isDark ? "rgba(255,255,255,0.04)": "rgba(0,0,0,0.04)",
    // ── Borders ──────────────────────────────────────────────────
    border:      isDark ? "rgba(6,182,212,0.16)"   : "rgba(0,0,0,0.09)",
    borderFocus: "#06b6d4",
    divider:     isDark ? "rgba(255,255,255,0.07)"  : "rgba(0,0,0,0.09)",
    // ── Text — WCAG AA compliant ──────────────────────────────────
    // text:    #f8fafc — 18.1:1 — page/card titles, stat values
    text:      isDark ? "#f8fafc"   : "#0f172a",
    // subtext: #94a3b8 — 5.9:1 — sidebar items, secondary info, descriptions
    subtext:   isDark ? "#94a3b8"   : "#374151",
    // muted:   #64748b — 3.5:1 — section labels, timestamps (decorative)
    muted:     isDark ? "#64748b"   : "#6b7280",
    // label:   #cbd5e1 — 10.7:1 — form labels, table headers, card body text
    label:     isDark ? "#cbd5e1"   : "#374151",
    // ── Accents ──────────────────────────────────────────────────
    primary:    "#06b6d4",
    primaryGlow:"rgba(6,182,212,0.15)",
    accent:     isDark ? "#22d3ee"  : "#0891b2",
    // ── Skeleton ──────────────────────────────────────────────────
    skeleton:  isDark ? "rgba(255,255,255,0.07)": "rgba(0,0,0,0.07)",
    skeletonShimmer: isDark
      ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)"
      : "linear-gradient(90deg, transparent, rgba(0,0,0,0.04), transparent)",
    // ── Shadows ───────────────────────────────────────────────────
    shadow:   isDark ? "0 8px 32px rgba(0,0,0,0.5)"   : "0 4px 20px rgba(0,0,0,0.08)",
    shadowLg: isDark ? "0 24px 64px rgba(0,0,0,0.65)" : "0 8px 32px rgba(0,0,0,0.12)",
    // ── Theme flag ────────────────────────────────────────────────
    isDark,
  };
}
