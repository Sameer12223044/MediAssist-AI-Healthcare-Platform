import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaHeartbeat, FaHome, FaUserMd, FaHospital, FaNewspaper, FaQuestionCircle,
  FaStar, FaEnvelope, FaImages, FaCog, FaChevronLeft, FaChevronRight,
  FaSignOutAlt, FaUsers, FaCalendarAlt, FaStethoscope, FaRobot, FaBell,
  FaHistory, FaChartLine, FaUserCircle, FaExclamationTriangle, FaCheck,
  FaTimes, FaCamera, FaShieldAlt,
} from "react-icons/fa";
import { useAdmin, ROLE_LABELS, ROLE_COLORS } from "../../context/AdminContext";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { notificationsDB } from "../../utils/adminStorage";
import toast from "react-hot-toast";

/* ── Navigation tree ───────────────────────────────────────────── */
const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { to: "/admin/dashboard",  icon: <FaHome />,      label: "Dashboard", section: "dashboard" },
      { to: "/admin/analytics",  icon: <FaChartLine />, label: "Analytics", section: "dashboard" },
    ],
  },
  {
    label: "Management",
    items: [
      { to: "/admin/doctors",      icon: <FaUserMd />,      label: "Doctors",      section: "doctors"       },
      { to: "/admin/hospitals",    icon: <FaHospital />,    label: "Hospitals",    section: "hospitals"     },
      { to: "/admin/appointments", icon: <FaCalendarAlt />, label: "Appointments", section: "appointments"  },
      { to: "/admin/services",     icon: <FaStethoscope />, label: "Services",     section: "services"      },
      { to: "/admin/users",        icon: <FaUsers />,       label: "Users",        section: "users"         },
    ],
  },
  {
    label: "Content",
    items: [
      { to: "/admin/blogs",        icon: <FaNewspaper />,      label: "Blog Articles", section: "blogs"       },
      { to: "/admin/faqs",         icon: <FaQuestionCircle />, label: "FAQs",          section: "faqs"        },
      { to: "/admin/testimonials", icon: <FaStar />,           label: "Testimonials",  section: "testimonials"},
      { to: "/admin/contacts",     icon: <FaEnvelope />,       label: "Contacts",      section: "contacts"    },
      { to: "/admin/media",        icon: <FaImages />,         label: "Media Library", section: "media"       },
    ],
  },
  {
    label: "AI & System",
    items: [
      { to: "/admin/ai",            icon: <FaRobot />,      label: "AI Manager",    section: "ai"            },
      { to: "/admin/notifications", icon: <FaBell />,       label: "Notifications", section: "notifications" },
      { to: "/admin/activity",      icon: <FaHistory />,    label: "Activity Log",  section: "activity"      },
      { to: "/admin/profile",       icon: <FaUserCircle />, label: "My Profile",    section: "dashboard"     },
      { to: "/admin/settings",      icon: <FaCog />,        label: "Settings",      section: "settings"      },
    ],
  },
];

/* ── Sign-Out Confirmation Modal ───────────────────────────────── */
function LogoutConfirmModal({ onConfirm, onCancel }) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCancel]);

  return (
    <AnimatePresence>
      <motion.div
        key="logout-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.70)", backdropFilter: "blur(6px)" }}
        onClick={onCancel}
      >
        <motion.div
          key="logout-modal"
          initial={{ opacity: 0, scale: 0.88, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.88, y: 24 }}
          transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          className="relative w-full max-w-sm rounded-2xl p-6 flex flex-col gap-5"
          style={{
            background: "rgba(9,14,30,0.98)",
            border: "1px solid rgba(239,68,68,0.3)",
            boxShadow: "0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(239,68,68,0.08)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Icon */}
          <div className="flex justify-center">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)" }}
            >
              <FaSignOutAlt className="text-red-400 text-2xl" />
            </div>
          </div>

          {/* Text */}
          <div className="text-center">
            <h3 className="text-white font-black text-lg mb-2">Sign Out?</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              You will be signed out of the Admin Panel. Your session will be fully cleared
              and you will need to log in again to access the dashboard.
            </p>
          </div>

          {/* Warning */}
          <div
            className="flex items-start gap-2 p-3 rounded-xl"
            style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.15)" }}
          >
            <FaExclamationTriangle className="text-red-400 flex-shrink-0 mt-0.5 text-xs" />
            <p className="text-red-300 text-xs leading-relaxed">
              Any unsaved changes will be lost. All authentication tokens and cached data will be cleared.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#94a3b8",
              }}
            >
              <FaTimes className="text-xs" />
              Cancel
            </button>
            <motion.button
              onClick={onConfirm}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white transition-all"
              style={{
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                boxShadow: "0 4px 16px rgba(239,68,68,0.35)",
              }}
            >
              <FaSignOutAlt />
              Sign Out
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ── Quick Profile Popover ──────────────────────────────────────── */
function ProfilePopover({ adminUser, roleStyle, onNavigate, onClose }) {
  const navigate = useNavigate();
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const handleGoToProfile = () => {
    onClose();
    navigate("/admin/profile");
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.94 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="absolute bottom-full left-0 mb-2 w-64 rounded-2xl overflow-hidden z-50"
      style={{
        background: "rgba(9,14,30,0.98)",
        border: "1px solid rgba(6,182,212,0.2)",
        boxShadow: "0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(6,182,212,0.05)",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Profile header */}
      <div
        className="p-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-lg flex-shrink-0 overflow-hidden"
            style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)" }}
          >
            {adminUser?.avatar
              ? <img src={adminUser.avatar} alt="avatar" className="w-full h-full object-cover" />
              : adminUser?.name?.charAt(0)?.toUpperCase() || "A"
            }
          </div>
          <div className="min-w-0">
            <p className="text-white font-bold text-sm truncate">{adminUser?.name}</p>
            <p className="text-slate-400 text-xs truncate">{adminUser?.email}</p>
            <span
              className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-bold"
              style={{ background: roleStyle.bg, color: roleStyle.color, border: `1px solid ${roleStyle.border}` }}
            >
              {ROLE_LABELS[adminUser?.role]}
            </span>
          </div>
        </div>
      </div>

      {/* Info rows */}
      <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="space-y-2">
          {adminUser?.phone && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-xs w-16">Phone</span>
              <span className="text-slate-300 text-xs">{adminUser.phone}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-xs w-16">Status</span>
            <span className="flex items-center gap-1 text-green-400 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Active
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-xs w-16">Access</span>
            <span className="text-slate-300 text-xs">
              {adminUser?.role === "admin" ? "Full Admin" : "Editor"}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-2">
        <button
          onClick={handleGoToProfile}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-all duration-150"
          style={{ color: "#94a3b8" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(6,182,212,0.08)"; e.currentTarget.style.color = "#06b6d4"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94a3b8"; }}
        >
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0"
            style={{ background: "rgba(6,182,212,0.1)", color: "#06b6d4" }}
          >
            <FaUserCircle />
          </span>
          View Full Profile
        </button>
        <button
          onClick={() => { onClose(); navigate("/admin/profile"); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-all duration-150"
          style={{ color: "#94a3b8" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(139,92,246,0.08)"; e.currentTarget.style.color = "#a78bfa"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94a3b8"; }}
        >
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0"
            style={{ background: "rgba(139,92,246,0.1)", color: "#a78bfa" }}
          >
            <FaCamera />
          </span>
          Edit Profile
        </button>
        <button
          onClick={() => { onClose(); navigate("/admin/settings"); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-all duration-150"
          style={{ color: "#94a3b8" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; e.currentTarget.style.color = "#818cf8"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94a3b8"; }}
        >
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0"
            style={{ background: "rgba(99,102,241,0.1)", color: "#818cf8" }}
          >
            <FaCog />
          </span>
          Admin Settings
        </button>
        <button
          onClick={() => { onClose(); navigate("/admin/profile"); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-all duration-150"
          style={{ color: "#94a3b8" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(34,197,94,0.08)"; e.currentTarget.style.color = "#22c55e"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94a3b8"; }}
        >
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0"
            style={{ background: "rgba(34,197,94,0.1)", color: "#22c55e" }}
          >
            <FaShieldAlt />
          </span>
          Security & Permissions
        </button>
      </div>
    </motion.div>
  );
}

/* ── Main Sidebar ───────────────────────────────────────────────── */
function AdminSidebar({ onCollapseChange }) {
  const [collapsed, setCollapsed] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);

  const { adminUser, adminLogout, can } = useAdmin();
  const s = useThemeStyles();
  const navigate = useNavigate();
  const unread = notificationsDB.getAll().filter((n) => !n.read).length;

  const handleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    onCollapseChange?.(next);
    // Close popover when collapsing
    if (next) setShowProfilePopover(false);
  };

  /* ── Confirmed Sign-Out ──────────────────────────────────────── */
  const handleLogoutConfirm = () => {
    setShowLogoutModal(false);

    // Log activity before clearing
    adminLogout();

    // Clear ALL session data
    try {
      // Clear all known keys
      [
        "mediassist_admin_token",
        "mediassist_admin_user",
        "admin_activity_log",
        "admin_user",
      ].forEach((k) => localStorage.removeItem(k));

      // Clear sessionStorage
      sessionStorage.clear();

      // Clear cookies (if any were set by JavaScript)
      document.cookie.split(";").forEach((c) => {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
    } catch { /* */ }

    toast.success("You have been signed out successfully.", {
      icon: "👋",
      duration: 3000,
    });

    // Replace history so Back button cannot return to dashboard
    navigate("/admin/login", { replace: true });

    // Extra: push a new state so even pressing Back shows login again
    setTimeout(() => {
      window.history.pushState(null, "", "/admin/login");
    }, 0);
  };

  const roleStyle = adminUser
    ? ROLE_COLORS[adminUser.role] || ROLE_COLORS.admin
    : ROLE_COLORS.admin;
  const width = collapsed ? 72 : 248;

  return (
    <>
      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <LogoutConfirmModal
          onConfirm={handleLogoutConfirm}
          onCancel={() => setShowLogoutModal(false)}
        />
      )}

      <motion.aside
        animate={{ width }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="fixed left-0 top-0 h-full z-40 flex flex-col overflow-hidden"
        style={{
          background: s.sidebar,
          borderRight: `1px solid ${s.divider}`,
          boxShadow: "6px 0 24px rgba(0,0,0,0.4)",
        }}
      >
        {/* ── Logo ─────────────────────────────────────────────── */}
        <div
          className="flex items-center gap-3 px-4 py-4 flex-shrink-0"
          style={{ borderBottom: `1px solid ${s.divider}` }}
        >
          <motion.div
            whileHover={{ rotate: 5 }}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
              boxShadow: "0 4px 12px rgba(6,182,212,0.4)",
            }}
          >
            <FaHeartbeat className="text-white text-base" />
          </motion.div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
              >
                <p className="font-black text-sm leading-none" style={{ color: s.text }}>
                  MediAssist
                </p>
                <p className="text-xs font-semibold mt-0.5" style={{ color: "#06b6d4" }}>
                  Admin Panel
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Nav ──────────────────────────────────────────────── */}
        <nav
          className="flex-1 overflow-y-auto py-3 space-y-4 scrollbar-hide"
          style={{ padding: collapsed ? "12px 8px" : "12px 10px" }}
        >
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter((item) => can(item.section));
            if (visibleItems.length === 0) return null;
            return (
              <div key={section.label}>
                <AnimatePresence>
                  {!collapsed && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="px-2 mb-1 text-xs font-bold uppercase tracking-widest"
                      style={{ color: s.isDark ? "#94a3b8" : "#9ca3af" }}
                    >
                      {section.label}
                    </motion.p>
                  )}
                </AnimatePresence>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative"
                      style={({ isActive }) => ({
                        background: isActive
                          ? "linear-gradient(135deg, rgba(6,182,212,0.18), rgba(59,130,246,0.12))"
                          : "transparent",
                        color: isActive ? "#22d3ee" : (s.isDark ? "#cbd5e1" : "#374151"),
                        border: isActive
                          ? "1px solid rgba(6,182,212,0.25)"
                          : "1px solid transparent",
                        fontWeight: isActive ? 600 : 500,
                      })}
                      title={collapsed ? item.label : undefined}
                    >
                      <span className="text-base flex-shrink-0 relative transition-colors duration-150">
                        {item.icon}
                        {item.to === "/admin/notifications" && unread > 0 && (
                          <span
                            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-xs font-bold text-white flex items-center justify-center"
                            style={{ background: "#ef4444", fontSize: 9 }}
                          >
                            {unread}
                          </span>
                        )}
                      </span>
                      <AnimatePresence>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.1 }}
                            className="truncate leading-none"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* ── Bottom: Profile + Sign Out ────────────────────────── */}
        <div
          className="flex-shrink-0 p-2 space-y-1"
          style={{ borderTop: `1px solid ${s.divider}` }}
        >
          {/* Profile Card — clickable, opens popover */}
          {adminUser && (
            <div className="relative">
              <AnimatePresence>
                {showProfilePopover && !collapsed && (
                  <ProfilePopover
                    adminUser={adminUser}
                    roleStyle={roleStyle}
                    onClose={() => setShowProfilePopover(false)}
                  />
                )}
              </AnimatePresence>

              <motion.button
                onClick={() => {
                  if (collapsed) {
                    // When collapsed, go directly to profile page
                    navigate("/admin/profile");
                  } else {
                    setShowProfilePopover((prev) => !prev);
                  }
                }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group text-left"
                style={{ background: s.row }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(6,182,212,0.08)";
                  e.currentTarget.style.boxShadow = "0 0 0 1px rgba(6,182,212,0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = s.row;
                  e.currentTarget.style.boxShadow = "none";
                }}
                title={collapsed ? `${adminUser.name} — Click to view profile` : "Click to view profile options"}
                aria-label="Admin profile — click for options"
              >
                {/* Avatar */}
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 overflow-hidden transition-transform duration-200 group-hover:scale-110"
                  style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)" }}
                >
                  {adminUser.avatar
                    ? <img src={adminUser.avatar} alt="avatar" className="w-full h-full object-cover" />
                    : adminUser.name?.charAt(0)?.toUpperCase()
                  }
                </div>

                {/* Name + role (hidden when collapsed) */}
                <AnimatePresence>
                  {!collapsed && (
                    <motion.div
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -6 }}
                      transition={{ duration: 0.15 }}
                      className="min-w-0 flex-1"
                    >
                      <p
                        className="text-xs font-bold truncate transition-colors duration-200 group-hover:text-cyan-300"
                        style={{ color: s.isDark ? "#f1f5f9" : s.text }}
                      >
                        {adminUser.name}
                      </p>
                      <span
                        className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                        style={{
                          background: roleStyle.bg,
                          color: roleStyle.color,
                          border: `1px solid ${roleStyle.border}`,
                        }}
                      >
                        {ROLE_LABELS[adminUser.role]}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Chevron indicator (only when expanded) */}
                {!collapsed && (
                  <motion.div
                    animate={{ rotate: showProfilePopover ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex-shrink-0 text-slate-500 group-hover:text-cyan-400 transition-colors"
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                      <path d="M1 3l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    </svg>
                  </motion.div>
                )}
              </motion.button>
            </div>
          )}

          {/* Sign Out Button */}
          <motion.button
            onClick={() => setShowLogoutModal(true)}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            className="w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group"
            style={{ color: s.isDark ? "#94a3b8" : "#6b7280" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.1)";
              e.currentTarget.style.color = "#f87171";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = s.isDark ? "#94a3b8" : "#6b7280";
            }}
            title="Sign Out"
            aria-label="Sign out of Admin Panel"
          >
            <FaSignOutAlt className="text-base flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.1 }}
                >
                  Sign Out
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={handleCollapse}
          className="absolute -right-3.5 top-[72px] w-7 h-7 rounded-full flex items-center justify-center z-50 transition-all hover:scale-110"
          style={{
            background: s.sidebar,
            border: `1px solid ${s.border}`,
            color: s.subtext,
            boxShadow: "2px 0 8px rgba(0,0,0,0.2)",
          }}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <FaChevronRight className="text-xs" /> : <FaChevronLeft className="text-xs" />}
        </button>
      </motion.aside>
    </>
  );
}

export default AdminSidebar;
