import { useState } from "react";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminNavbar  from "../components/admin/AdminNavbar";
import { useThemeStyles } from "../context/AdminThemeContext";
import PageBackground from "../components/PageBackground";

function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarWidth = collapsed ? 72 : 248;
  const s = useThemeStyles();

  return (
    <div className="min-h-screen relative" style={{ transition: "background 0.25s ease" }}>

      {/* ── Dynamic route-aware background ──────────────────────── */}
      <PageBackground scope="admin" />

      {/* ── Glassmorphism base layer — ensures text is always readable over background images */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background: s.isDark
            ? "rgba(2,8,23,0.52)"           // dark: stronger tint — cards/text are readable
            : "rgba(241,245,249,0.42)",      // light: subtle tint
        }}
      />
      {/* ── Subtle ambient gradient for depth ─────────────────────── */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background:
            "radial-gradient(ellipse 70% 50% at 15% 10%, rgba(6,182,212,0.04) 0%, transparent 60%), " +
            "radial-gradient(ellipse 50% 60% at 85% 90%, rgba(59,130,246,0.04) 0%, transparent 60%)",
        }}
      />

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <AdminSidebar onCollapseChange={setCollapsed} />

      {/* ── Top navbar ──────────────────────────────────────────── */}
      <AdminNavbar sidebarWidth={sidebarWidth} />

      {/* ── Page content ────────────────────────────────────────── */}
      <main
        className="relative"
        style={{
          zIndex: 10,
          marginLeft: sidebarWidth,
          paddingTop: "calc(64px + 1.5rem)",
          paddingLeft: 24,
          paddingRight: 24,
          paddingBottom: 32,
          minHeight: "100vh",
          transition: "margin-left 0.25s ease",
        }}
      >
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;
