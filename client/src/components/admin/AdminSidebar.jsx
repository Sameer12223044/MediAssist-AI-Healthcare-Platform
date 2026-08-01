import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaHeartbeat, FaHome, FaUserMd, FaHospital, FaNewspaper, FaQuestionCircle,
  FaStar, FaEnvelope, FaImages, FaCog, FaChevronLeft, FaChevronRight, FaSignOutAlt,
  FaUsers, FaCalendarAlt, FaStethoscope, FaRobot, FaBell, FaHistory,
  FaChartLine, FaUserCircle } from "react-icons/fa";
import { useAdmin, ROLE_LABELS, ROLE_COLORS } from "../../context/AdminContext";
import { useThemeStyles } from "../../context/AdminThemeContext";
import { notificationsDB } from "../../utils/adminStorage";
import toast from "react-hot-toast";

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { to: "/admin/dashboard",  icon: <FaHome />,       label: "Dashboard",  section: "dashboard"  },
      { to: "/admin/analytics",  icon: <FaChartLine />,  label: "Analytics",  section: "dashboard"  },
    ],
  },
  {
    label: "Management",
    items: [
      { to: "/admin/doctors",      icon: <FaUserMd />,        label: "Doctors",       section: "doctors" },
      { to: "/admin/hospitals",    icon: <FaHospital />,      label: "Hospitals",     section: "hospitals" },
      { to: "/admin/appointments", icon: <FaCalendarAlt />,   label: "Appointments",  section: "appointments" },
      { to: "/admin/services",     icon: <FaStethoscope />,   label: "Services",      section: "services" },
      { to: "/admin/users",        icon: <FaUsers />,         label: "Users",         section: "users" },
    ],
  },
  {
    label: "Content",
    items: [
      { to: "/admin/blogs",        icon: <FaNewspaper />,     label: "Blog Articles", section: "blogs" },
      { to: "/admin/faqs",         icon: <FaQuestionCircle />,label: "FAQs",          section: "faqs" },
      { to: "/admin/testimonials", icon: <FaStar />,          label: "Testimonials",  section: "testimonials" },
      { to: "/admin/contacts",     icon: <FaEnvelope />,      label: "Contacts",      section: "contacts" },
      { to: "/admin/media",        icon: <FaImages />,        label: "Media Library", section: "media" },
    ],
  },
  {
    label: "AI & System",
    items: [
      { to: "/admin/ai",            icon: <FaRobot />,       label: "AI Manager",    section: "ai"            },
      { to: "/admin/notifications", icon: <FaBell />,        label: "Notifications", section: "notifications" },
      { to: "/admin/activity",      icon: <FaHistory />,     label: "Activity Log",  section: "activity"      },
      { to: "/admin/profile",       icon: <FaUserCircle />,  label: "My Profile",    section: "dashboard"     },
      { to: "/admin/settings",      icon: <FaCog />,         label: "Settings",      section: "settings"      },
    ],
  },
];

function AdminSidebar({ onCollapseChange }) {
  const [collapsed, setCollapsed] = useState(false);
  const { adminUser, adminLogout, can } = useAdmin();
  const s = useThemeStyles();
  const navigate = useNavigate();
  const unread = notificationsDB.getAll().filter(n => !n.read).length;

  const handleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    onCollapseChange?.(next);
  };

  const handleLogout = () => {
    adminLogout();
    toast.success("Logged out successfully");
    navigate("/admin/login");
  };

  const roleStyle = adminUser ? ROLE_COLORS[adminUser.role] || ROLE_COLORS.admin : ROLE_COLORS.admin;
  const width = collapsed ? 72 : 248;

  return (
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
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 flex-shrink-0" style={{ borderBottom: `1px solid ${s.divider}` }}>
        <motion.div whileHover={{ rotate: 5 }} className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 cursor-pointer"
          style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 4px 12px rgba(6,182,212,0.4)" }}>
          <FaHeartbeat className="text-white text-base" />
        </motion.div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.15 }}>
              <p className="font-black text-sm leading-none" style={{ color: s.text }}>MediAssist</p>
              <p className="text-xs font-semibold mt-0.5" style={{ color: "#06b6d4" }}>Admin Panel</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-4 scrollbar-hide" style={{ padding: collapsed ? "12px 8px" : "12px 10px" }}>
        {NAV_SECTIONS.map((section) => {
          const visibleItems = section.items.filter(item => can(item.section));
          if (visibleItems.length === 0) return null;
          return (
            <div key={section.label}>
              <AnimatePresence>
                {!collapsed && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="px-2 mb-1 text-xs font-bold uppercase tracking-widest"
                    style={{ color: s.isDark ? "#94a3b8" : "#9ca3af" }}>
                    {section.label}
                  </motion.p>
                )}
              </AnimatePresence>
              <div className="space-y-0.5">
                {visibleItems.map((item) => (
                  <NavLink key={item.to} to={item.to}
                    className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative"
                    style={({ isActive }) => ({
                      background: isActive ? "linear-gradient(135deg, rgba(6,182,212,0.18), rgba(59,130,246,0.12))" : "transparent",
                      color: isActive ? "#22d3ee" : (s.isDark ? "#cbd5e1" : "#374151"),
                      border: isActive ? "1px solid rgba(6,182,212,0.25)" : "1px solid transparent",
                      fontWeight: isActive ? 600 : 500,
                    })}
                    title={collapsed ? item.label : undefined}
                  >
                    <span
                      className="text-base flex-shrink-0 relative transition-colors duration-150"
                      style={{}}
                    >
                      {item.icon}
                      {item.to === "/admin/notifications" && unread > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-xs font-bold text-white flex items-center justify-center"
                          style={{ background: "#ef4444", fontSize: 9 }}>{unread}</span>
                      )}
                    </span>
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          transition={{ duration: 0.1 }} className="truncate leading-none">{item.label}</motion.span>
                      )}
                    </AnimatePresence>
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="flex-shrink-0 p-2 space-y-1" style={{ borderTop: `1px solid ${s.divider}` }}>
        {adminUser && !collapsed && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl" style={{ background: s.row }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)" }}>
              {adminUser.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold truncate"
                style={{ color: s.isDark ? "#f1f5f9" : s.text }}>
                {adminUser.name}
              </p>
              <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                style={{ background: roleStyle.bg, color: roleStyle.color, border: `1px solid ${roleStyle.border}` }}>
                {ROLE_LABELS[adminUser.role]}
              </span>
            </div>
          </div>
        )}
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{ color: s.isDark ? "#94a3b8" : s.subtext }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.1)"; e.currentTarget.style.color = "#f87171"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = s.subtext; }}>
          <FaSignOutAlt className="text-base flex-shrink-0" />
          <AnimatePresence>
            {!collapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Sign Out</motion.span>}
          </AnimatePresence>
        </button>
      </div>

      {/* Collapse toggle */}
      <button onClick={handleCollapse}
        className="absolute -right-3.5 top-[72px] w-7 h-7 rounded-full flex items-center justify-center z-50 transition-all hover:scale-110"
        style={{ background: s.sidebar, border: `1px solid ${s.border}`, color: s.subtext, boxShadow: "2px 0 8px rgba(0,0,0,0.2)" }}>
        {collapsed ? <FaChevronRight className="text-xs" /> : <FaChevronLeft className="text-xs" />}
      </button>
    </motion.aside>
  );
}

export default AdminSidebar;
