import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaBell, FaSearch, FaSun, FaMoon, FaChevronDown, FaSignOutAlt, FaUser, FaCog } from "react-icons/fa";
import { useAdmin, ROLE_LABELS, ROLE_COLORS } from "../../context/AdminContext";
import { useAdminTheme, useThemeStyles } from "../../context/AdminThemeContext";
import { notificationsDB } from "../../utils/adminStorage";
import { fmtDate } from "../../utils/adminHelpers";
import toast from "react-hot-toast";

const ROUTE_TITLES = {
  "/admin/dashboard":    "Dashboard",
  "/admin/analytics":    "Analytics",
  "/admin/profile":      "My Profile",
  "/admin/doctors":      "Manage Doctors",
  "/admin/hospitals":    "Manage Hospitals",
  "/admin/appointments": "Appointments",
  "/admin/services":     "Medical Services",
  "/admin/users":        "User Management",
  "/admin/blogs":        "Blog Articles",
  "/admin/faqs":         "FAQ Manager",
  "/admin/testimonials": "Testimonials",
  "/admin/contacts":     "Contact Submissions",
  "/admin/media":        "Media Library",
  "/admin/ai":           "AI Manager",
  "/admin/notifications":"Notifications",
  "/admin/activity":     "Activity Log",
  "/admin/settings":     "Settings",
};

const NOTIF_ICONS = { message: "✉️", appointment: "📅", user: "👤", system: "⚙️" };

function AdminNavbar({ sidebarWidth }) {
  const { pathname } = useLocation();
  const navigate     = useNavigate();
  const { adminUser, adminLogout } = useAdmin();
  const { isDark, toggleTheme }    = useAdminTheme();
  const s = useThemeStyles();

  const [notifOpen,  setNotifOpen]  = useState(false);
  const [userOpen,   setUserOpen]   = useState(false);
  const [notifs,     setNotifs]     = useState(() => notificationsDB.getAll().slice(0, 8));
  const unread = notifs.filter(n => !n.read).length;

  const title = ROUTE_TITLES[pathname] || "Admin";
  const roleStyle = adminUser ? (ROLE_COLORS[adminUser.role] || ROLE_COLORS.admin) : ROLE_COLORS.admin;

  const markAllRead = () => {
    notifs.forEach(n => { if (!n.read) notificationsDB.update(n.id, { read: true }); });
    setNotifs(notifs.map(n => ({ ...n, read: true })));
  };

  const handleLogout = () => { adminLogout(); toast.success("Logged out"); navigate("/admin/login"); };

  const dropdownStyle = {
    position: "absolute", top: "calc(100% + 8px)", right: 0, zIndex: 100,
    background: s.card, border: `1px solid ${s.border}`, borderRadius: 16,
    boxShadow: s.shadowLg, minWidth: 280,
    transformOrigin: "top right",
  };

  return (
    <header className="fixed top-0 right-0 z-30 flex items-center justify-between px-6 h-16"
      style={{ left: sidebarWidth, background: s.navbar, backdropFilter: "blur(16px)", borderBottom: `1px solid ${s.divider}`, transition: "left 0.25s ease" }}>

      {/* Left: breadcrumb */}
      <div>
        <p className="text-xs font-medium" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>MediAssist AI Admin</p>
        <h2 className="font-black text-base leading-tight" style={{ color: s.isDark ? "#f8fafc" : s.text }}>{title}</h2>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">

        {/* Theme toggle */}
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          onClick={toggleTheme}
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
          style={{ background: s.row, border: `1px solid ${s.border}`, color: s.subtext }}>
          {isDark ? <FaSun className="text-amber-400 text-sm" /> : <FaMoon className="text-slate-600 text-sm" />}
        </motion.button>

        {/* Notifications */}
        <div className="relative">
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); }}
            className="w-9 h-9 rounded-xl flex items-center justify-center relative transition-all"
            style={{ background: s.row, border: `1px solid ${s.border}`, color: s.isDark ? "#94a3b8" : s.subtext }}>
            <FaBell className="text-sm" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white flex items-center justify-center font-bold"
                style={{ background: "#ef4444", fontSize: 9 }}>{unread}</span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div initial={{ opacity: 0, scale: 0.93, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.93 }} style={{ ...dropdownStyle, width: 320 }}
                onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between px-4 pt-4 pb-3" style={{ borderBottom: `1px solid ${s.divider}` }}>
                  <p className="font-bold text-sm" style={{ color: s.text }}>Notifications {unread > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs" style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444" }}>{unread}</span>}</p>
                  {unread > 0 && <button className="text-xs font-semibold" style={{ color: "#06b6d4" }} onClick={markAllRead}>Mark all read</button>}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifs.length === 0 ? (
                    <p className="text-center py-8 text-sm" style={{ color: s.subtext }}>All caught up! 🎉</p>
                  ) : notifs.map(n => (
                    <div key={n.id} className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-all"
                      style={{ background: n.read ? "transparent" : s.primaryGlow, borderBottom: `1px solid ${s.divider}` }}
                      onClick={() => { notificationsDB.update(n.id, { read: true }); setNotifs(notifs.map(x => x.id === n.id ? { ...x, read: true } : x)); navigate(n.link || "/admin/dashboard"); setNotifOpen(false); }}>
                      <span className="text-base flex-shrink-0">{NOTIF_ICONS[n.type] || "🔔"}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold" style={{ color: s.isDark ? "#f1f5f9" : s.text }}>{n.title}</p>
                        <p className="text-xs mt-0.5 truncate" style={{ color: s.isDark ? "#94a3b8" : s.subtext }}>{n.body}</p>
                        <p className="text-xs mt-1" style={{ color: s.isDark ? "#64748b" : s.muted }}>{fmtDate(n.createdAt)}</p>
                      </div>
                      {!n.read && <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ background: "#06b6d4" }} />}
                    </div>
                  ))}
                </div>
                <div className="p-2" style={{ borderTop: `1px solid ${s.divider}` }}>
                  <button className="w-full py-2 rounded-xl text-xs font-semibold text-center transition-all hover:bg-white/5" style={{ color: "#06b6d4" }}
                    onClick={() => { navigate("/admin/notifications"); setNotifOpen(false); }}>
                    View All Notifications →
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User menu */}
        <div className="relative">
          <button onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all"
            style={{ background: s.row, border: `1px solid ${s.border}` }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)" }}>
              {adminUser?.name?.charAt(0) || "A"}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold leading-none" style={{ color: s.text }}>{adminUser?.name || "Admin"}</p>
              <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold" style={{ background: roleStyle.bg, color: roleStyle.color }}>
                {ROLE_LABELS[adminUser?.role] || "Admin"}
              </span>
            </div>
            <FaChevronDown className="text-xs" style={{ color: s.subtext }} />
          </button>

          <AnimatePresence>
            {userOpen && (
              <motion.div initial={{ opacity: 0, scale: 0.93, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.93 }} style={dropdownStyle} onClick={e => e.stopPropagation()}>
                <div className="px-4 py-3" style={{ borderBottom: `1px solid ${s.divider}` }}>
                  <p className="font-bold text-sm" style={{ color: s.text }}>{adminUser?.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: s.subtext }}>{adminUser?.email}</p>
                </div>
                {[
                  { icon: <FaUser />, label: "Profile", action: () => { navigate("/admin/settings"); setUserOpen(false); } },
                  { icon: <FaCog />,  label: "Settings", action: () => { navigate("/admin/settings"); setUserOpen(false); } },
                ].map(item => (
                  <button key={item.label} onClick={item.action}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all text-left"
                    style={{ color: s.isDark ? "#cbd5e1" : s.subtext }}
                    onMouseEnter={e => e.currentTarget.style.background = s.rowHover}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <span style={{ color: s.isDark ? "#94a3b8" : s.muted }}>{item.icon}</span> {item.label}
                  </button>
                ))}
                <div style={{ borderTop: `1px solid ${s.divider}` }}>
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all text-left"
                    style={{ color: "#f87171" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <FaSignOutAlt /> Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Click outside handler */}
      {(notifOpen || userOpen) && (
        <div className="fixed inset-0 z-40" onClick={() => { setNotifOpen(false); setUserOpen(false); }} />
      )}
    </header>
  );
}

export default AdminNavbar;
