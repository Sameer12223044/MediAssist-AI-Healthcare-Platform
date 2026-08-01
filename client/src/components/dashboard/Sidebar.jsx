import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaHeartbeat,
  FaHome,
  FaRobot,
  FaPills,
  FaChartLine,
  FaHospital,
  FaCalendarAlt,
  FaUser,
  FaCog,
  FaSignOutAlt,
  FaChevronLeft,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useSidebar } from "../../context/SidebarContext";
import { useUserThemeStyles } from "../../context/UserThemeContext";
import toast from "react-hot-toast";

const menuItems = [
  { title: "Dashboard", icon: <FaHome />, path: "/dashboard" },
  { title: "AI Symptom Checker", icon: <FaRobot />, path: "/symptom-checker" },
  { title: "Medicine Reminder", icon: <FaPills />, path: "/medicine" },
  { title: "Health Reports", icon: <FaChartLine />, path: "/reports" },
  { title: "Nearby Hospitals", icon: <FaHospital />, path: "/hospitals" },
  { title: "Appointments", icon: <FaCalendarAlt />, path: "/appointments" },
];

const bottomItems = [
  { title: "Profile", icon: <FaUser />, path: "/profile" },
  { title: "Settings", icon: <FaCog />, path: "/settings" },
];

function Sidebar() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { collapsed, setCollapsed } = useSidebar();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const s  = useUserThemeStyles();
  const w  = collapsed ? 80 : 280;

  return (
    <motion.aside
      animate={{ width: w }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed left-0 top-0 h-screen flex flex-col z-40 overflow-hidden"
      style={{
        background: s.sidebar,
        backdropFilter: "blur(20px)",
        borderRight: `1px solid ${s.sidebarBorder}`,
        boxShadow: s.isDark ? "4px 0 24px rgba(0,0,0,0.4)" : "4px 0 20px rgba(0,0,0,0.06)",
      }}
    >
      {/* Logo Area */}
      <div
        className="flex items-center justify-between px-5 py-5"
        style={{ borderBottom: `1px solid ${s.divider}` }}
      >
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                  boxShadow: "0 4px 15px rgba(6,182,212,0.4)",
                }}
              >
                <FaHeartbeat className="text-white text-lg" />
              </div>
              <div>
                <h2 style={{ color: s.text }} className="font-black text-lg leading-none">
                  Medi
                  <span
                    style={{
                      background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Assist
                  </span>
                </h2>
                <p className="text-xs" style={{ color: s.muted }}>AI Healthcare</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {collapsed && (
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto"
            style={{
              background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
              boxShadow: "0 4px 15px rgba(6,182,212,0.4)",
            }}
          >
            <FaHeartbeat className="text-white text-lg" />
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 flex-shrink-0"
          style={{
            background: s.isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
            color: s.subtext,
          }}
        >
          <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <FaChevronLeft className="text-xs" />
          </motion.div>
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="text-xs font-bold uppercase tracking-widest px-3 mb-3 select-none"
            style={{ color: s.muted }}>
            Main Menu
          </p>
        )}
        {menuItems.map((item) => (
          <NavLink
            key={item.title}
            to={item.path}
            title={item.title}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
                isActive ? "active-nav" : ""
              }`
            }
            style={({ isActive }) =>
              isActive
                ? {
                    background:
                      "linear-gradient(135deg, rgba(6,182,212,0.15), rgba(59,130,246,0.08))",
                    border: "1px solid rgba(6,182,212,0.25)",
                    color: "#06b6d4",
                  }
                : {
                    color: s.subtext,
                  }
            }
          >
            {({ isActive }) => (
              <>
                {/* Active indicator */}
                {isActive && (
                  <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                    style={{ background: "linear-gradient(180deg, #06b6d4, #3b82f6)" }}
                  />
                )}
                <span
                  className={`text-lg flex-shrink-0 transition-colors duration-200 ${
                    isActive ? "text-cyan-400" : "text-slate-400 group-hover:text-cyan-400"
                  }`}
                >
                  {item.icon}
                </span>
                <AnimatePresence mode="wait">
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -5 }}
                      transition={{ duration: 0.2 }}
                      className="font-medium text-sm whitespace-nowrap"
                    >
                      {item.title}
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>
        ))}

        <div className="pt-4">
          {!collapsed && (
            <p className="text-xs font-bold uppercase tracking-widest px-3 mb-3 select-none"
              style={{ color: s.muted }}>
              Account
            </p>
          )}
          {bottomItems.map((item) => (
            <NavLink
              key={item.title}
              to={item.path}
              title={item.title}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                  isActive ? "" : "text-slate-300 hover:text-white hover:bg-white/5"
                }`
              }
              style={({ isActive }) =>
                isActive
                  ? {
                      background:
                        "linear-gradient(135deg, rgba(6,182,212,0.15), rgba(59,130,246,0.08))",
                      border: "1px solid rgba(6,182,212,0.25)",
                      color: "#06b6d4",
                    }
                  : { color: s.subtext }
              }
            >
              <span className="text-lg flex-shrink-0 text-slate-400 group-hover:text-cyan-400 transition-colors duration-200">{item.icon}</span>
              <AnimatePresence mode="wait">
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -5 }}
                    transition={{ duration: 0.2 }}
                    className="font-medium text-sm"
                  >
                    {item.title}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* User & Logout */}
      <div
        className="p-3"
        style={{ borderTop: `1px solid ${s.divider}` }}
      >
        {!collapsed && user && (
          <motion.button
            onClick={() => navigate("/profile")}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-3 px-3 py-3 rounded-xl mb-2 w-full text-left cursor-pointer transition-all duration-200 group"
            style={{
              background: s.isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"
            }}
            aria-label="Go to profile"
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(6,182,212,0.08)";
              e.currentTarget.style.boxShadow  = "0 0 0 1px rgba(6,182,212,0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.04)";
              e.currentTarget.style.boxShadow  = "none";
            }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
              style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)" }}
            >
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate transition-colors" style={{ color: s.text }}>
                {user.name || "User"}
              </p>
              <p className="text-xs truncate" style={{ color: s.muted }}>{user.email}</p>
            </div>
          </motion.button>
        )}

        <button
          onClick={handleLogout}
          title="Logout"
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 hover:bg-red-500/10"
          style={{ color: s.subtext }}
        >
          <FaSignOutAlt className="text-lg flex-shrink-0" />
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -5 }}
                transition={{ duration: 0.2 }}
                className="font-medium text-sm"
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}

export default Sidebar;