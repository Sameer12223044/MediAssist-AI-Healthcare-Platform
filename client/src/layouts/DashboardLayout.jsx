import { Sidebar, Navbar } from "../components/dashboard";
import DashboardFooter from "../components/dashboard/DashboardFooter";
import { useSidebar } from "../context/SidebarContext";
import { useUserTheme, useUserThemeStyles } from "../context/UserThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { useEffect } from "react";

/**
 * DashboardLayout — shared wrapper for all protected pages.
 * Sidebar collapse state is read from SidebarContext so the
 * main content area shifts correctly without prop drilling.
 * Theme (dark/light) is read from UserThemeContext and applied
 * via data-user-theme on <html> for global CSS scoping.
 */
function DashboardLayout({ children }) {
  const { collapsed } = useSidebar();
  const { theme } = useUserTheme();
  const s = useUserThemeStyles();
  const { isRTL } = useLanguage();
  const sidebarWidth = collapsed ? 80 : 280;

  // Keep <html> in sync (also done in context, but re-assert on layout mount)
  useEffect(() => {
    document.documentElement.setAttribute("data-user-theme", theme);
  }, [theme]);

  return (
    <div
      className="min-h-screen relative"
      style={{
        // Transparent — lets PageBackground (from App.jsx) show through
        background: "transparent",
        transition: "background 0.25s ease",
      }}
    >
      {/* ── Readability overlay: subtle tint so content is readable over bg images ── */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background: s.isDark
            ? "rgba(2,8,23,0.50)"         // dark mode: moderate tint
            : "rgba(240,244,248,0.38)",   // light mode: very light tint
        }}
      />

      {/* ── Ambient accent gradients ─────────────────────────────────────────── */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background:
            "radial-gradient(ellipse 70% 50% at 10% 5%, rgba(6,182,212,0.06) 0%, transparent 55%), " +
            "radial-gradient(ellipse 60% 50% at 90% 95%, rgba(139,92,246,0.05) 0%, transparent 55%)",
        }}
      />

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content — responds to sidebar collapse */}
      <div
        className="relative flex flex-col min-h-screen transition-all duration-300"
        style={{
          marginLeft:  isRTL ? 0          : sidebarWidth,
          marginRight: isRTL ? sidebarWidth : 0,
          zIndex: 10,
        }}
      >
        <Navbar />

        {/* Page content — top padding clears the 72px fixed Navbar */}
        <main
          className="flex-1 px-6 md:px-8 pb-8"
          style={{ paddingTop: "calc(72px + 1.5rem)" }}
        >
          {children}
        </main>

        <DashboardFooter />
      </div>
    </div>
  );
}

export default DashboardLayout;
