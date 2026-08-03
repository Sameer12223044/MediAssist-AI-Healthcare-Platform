import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaBell,
  FaSearch,
  FaUser,
  FaCog,
  FaTachometerAlt,
  FaSignOutAlt,
  FaChevronDown,
  FaRobot,
  FaPills,
  FaChartLine,
  FaHospital,
  FaCalendarAlt,
  FaTimes,
  FaSun,
  FaMoon,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { useAuth } from "../../context/AuthContext";
import { useSidebar } from "../../context/SidebarContext";
import { useUserTheme, useUserThemeStyles } from "../../context/UserThemeContext";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../context/LanguageContext";
import toast from "react-hot-toast";

/* ─────────────────────────────────────────────────────────────
   Global search index — every searchable item in the dashboard
───────────────────────────────────────────────────────────── */
const SEARCH_INDEX = [
  // Dashboard sections
  { label: "Dashboard",           desc: "Overview & stats",                path: "/dashboard",       icon: <FaTachometerAlt />, color: "#06b6d4",  group: "Pages"    },
  { label: "AI Symptom Checker",  desc: "Check symptoms with AI",          path: "/symptom-checker", icon: <FaRobot />,         color: "#8b5cf6",  group: "Features" },
  { label: "Medicine Reminder",   desc: "Track daily medications",         path: "/medicine",        icon: <FaPills />,         color: "#22c55e",  group: "Features" },
  { label: "Health Reports",      desc: "Charts & health analytics",       path: "/reports",         icon: <FaChartLine />,     color: "#f97316",  group: "Features" },
  { label: "Nearby Hospitals",    desc: "Find hospitals near you",         path: "/hospitals",       icon: <FaHospital />,      color: "#3b82f6",  group: "Features" },
  { label: "Appointments",        desc: "Book & manage appointments",      path: "/appointments",    icon: <FaCalendarAlt />,   color: "#ec4899",  group: "Features" },
  { label: "Profile",             desc: "View and edit your profile",      path: "/profile",         icon: <FaUser />,          color: "#06b6d4",  group: "Account"  },
  { label: "Settings",            desc: "Notifications, privacy, display", path: "/settings",        icon: <FaCog />,           color: "#94a3b8",  group: "Account"  },
  // Settings sub-items
  { label: "Notification Settings", desc: "Medicine & AI alert preferences", path: "/settings",     icon: <FaBell />,          color: "#8b5cf6",  group: "Settings" },
  { label: "Privacy & Security",    desc: "2FA, encryption, data sharing",   path: "/settings",     icon: <FaCog />,           color: "#8b5cf6",  group: "Settings" },
  // Quick action shortcuts
  { label: "AI Diagnosis",        desc: "Start a new symptom check",       path: "/symptom-checker", icon: <FaRobot />,        color: "#06b6d4",  group: "Actions"  },
  { label: "Book Appointment",    desc: "Schedule a doctor visit",         path: "/appointments",    icon: <FaCalendarAlt />,   color: "#22c55e",  group: "Actions"  },
  { label: "AIIMS New Delhi",        desc: "Government Teaching Hospital",       path: "/hospitals",       icon: <FaHospital />,      color: "#3b82f6",  group: "Hospitals"  },
  { label: "Apollo Hospitals",        desc: "Chennai · Multi-Specialty",          path: "/hospitals",       icon: <FaHospital />,      color: "#8b5cf6",  group: "Hospitals"  },
  { label: "Fortis Hospital",          desc: "Bengaluru · Super Speciality",       path: "/hospitals",       icon: <FaHospital />,      color: "#22c55e",  group: "Hospitals"  },
  { label: "Medanta — The Medicity",   desc: "Gurugram · Multi-Specialty",        path: "/hospitals",       icon: <FaHospital />,      color: "#f97316",  group: "Hospitals"  },
  { label: "Weekly Health Report",  desc: "Jul 8, 2024 · Score 94%",      path: "/reports",         icon: <FaChartLine />,     color: "#06b6d4",  group: "Reports"  },
  { label: "AI Symptom Analysis",   desc: "Jul 5, 2024 · Score 87%",      path: "/reports",         icon: <FaRobot />,         color: "#8b5cf6",  group: "Reports"  },
  { label: "Medicine Adherence",    desc: "Jul 1, 2024 · Score 85%",      path: "/reports",         icon: <FaPills />,         color: "#22c55e",  group: "Reports"  },
  { label: "Vitamin D3",           desc: "Daily · 9:00 AM",               path: "/medicine",        icon: <FaPills />,         color: "#f97316",  group: "Medicines"},
  { label: "Metformin",            desc: "Twice daily · 250mg",           path: "/medicine",        icon: <FaPills />,         color: "#3b82f6",  group: "Medicines"},
];

/* ─────────────────────────────────────────────────────────────
   Notifications
───────────────────────────────────────────────────────────── */
const INITIAL_NOTIFICATIONS = [
  { id: 1, title: "Medicine Reminder",    message: "Time to take Vitamin D3 — 1 capsule",         time: "5 min ago", color: "#8b5cf6", unread: true  },
  { id: 2, title: "AI Diagnosis Ready",   message: "Your symptom analysis report is ready to view", time: "1 hr ago",  color: "#06b6d4", unread: true  },
  { id: 3, title: "Appointment Tomorrow", message: "Dr. Priya Singh — AIIMS New Delhi — 10:00 AM",                time: "3 hr ago",  color: "#22c55e", unread: false },
];

const dropdownItems = [
  { label: "My Profile", icon: <FaUser />,         path: "/profile",   color: "#06b6d4" },
  { label: "Settings",   icon: <FaCog />,           path: "/settings",  color: "#8b5cf6" },
  { label: "Dashboard",  icon: <FaTachometerAlt />, path: "/dashboard", color: "#22c55e" },
];

/* ─────────────────────────────────────────────────────────────
   Component
───────────────────────────────────────────────────────────── */
function DashboardNavbar() {
  const { user, logout }  = useAuth();
  const { collapsed }     = useSidebar();
  const { isDark, toggleTheme } = useUserTheme();
  const s = useUserThemeStyles();
  const navigate          = useNavigate();
  const { t }             = useTranslation();
  const { isRTL }         = useLanguage();
  const sidebarWidth      = collapsed ? 80 : 280;

  const [showNotif,     setShowNotif]    = useState(false);
  const [showDropdown,  setShowDropdown] = useState(false);
  const [search,        setSearch]       = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const notifRef    = useRef(null);
  const dropdownRef = useRef(null);
  const searchRef   = useRef(null);

  /* ── Greeting ── */
  const now     = new Date();
  const dateStr = now.toLocaleDateString(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  const hour     = now.getHours();
  const greeting = hour < 12 ? t("navbar.goodMorning") : hour < 17 ? t("navbar.goodAfternoon") : t("navbar.goodEvening");

  const unreadCount = notifications.filter((n) => n.unread).length;

  /* ── Search filtering ── */
  const trimmed      = search.trim().toLowerCase();
  const searchResults = trimmed.length >= 1
    ? SEARCH_INDEX.filter(
        (item) =>
          item.label.toLowerCase().includes(trimmed) ||
          item.desc.toLowerCase().includes(trimmed)  ||
          item.group.toLowerCase().includes(trimmed)
      )
    : [];

  const showSearchPanel = searchFocused && trimmed.length >= 1;

  /* ── Close all panels on outside click ── */
  const handleOutsideClick = useCallback((e) => {
    if (notifRef.current    && !notifRef.current.contains(e.target))    setShowNotif(false);
    if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowDropdown(false);
    if (searchRef.current   && !searchRef.current.contains(e.target))   setSearchFocused(false);
  }, []);

  /* ── Escape key ── */
  const handleKeyDown = useCallback((e) => {
    if (e.key === "Escape") {
      setShowNotif(false);
      setShowDropdown(false);
      setSearchFocused(false);
      setSearch("");
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown",   handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown",   handleKeyDown);
    };
  }, [handleOutsideClick, handleKeyDown]);

  /* ── Logout ── */
  const handleLogout = () => {
    setShowDropdown(false);
    logout();
    toast.success(t("navbar.signOut"));
    navigate("/login");
  };

  /* ── Navigate from search result ── */
  const handleSearchSelect = (path) => {
    setSearch("");
    setSearchFocused(false);
    navigate(path);
  };

  /* ── Avatar initials ── */
  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "U";

  /* ── Group search results ── */
  const grouped = searchResults.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  return (
    <header
      className="fixed top-0 right-0 z-30 flex items-center justify-between px-6 md:px-8 gap-4 transition-all duration-300"
      style={{
        left:  isRTL ? 0           : sidebarWidth,
        right: isRTL ? sidebarWidth : 0,
        height: 72,
        background: s.navbar,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: `1px solid ${s.navbarBorder}`,
      }}
    >
      {/* ── Left: Greeting ── */}
      <div className="flex-1 min-w-0">
        <p className="text-xs flex items-center gap-1.5" style={{ color: s.muted }}>
          <HiSparkles className="text-cyan-400 flex-shrink-0" />
          {greeting},{" "}
          <span className="font-semibold truncate" style={{ color: s.text }}>
            {user?.name?.split(" ")[0] || "User"}
          </span>
        </p>
        <p className="text-xs truncate" style={{ color: s.muted }}>{dateStr}</p>
      </div>

      {/* ── Centre: Global Search ── */}
      <div className="hidden md:flex items-center flex-1 max-w-sm relative" ref={searchRef}>
        <FaSearch
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none"
          style={{ zIndex: 1 }}
        />
        <input
          id="global-search"
          type="text"
          placeholder={t("navbar.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={() => { setSearchFocused(true); setShowNotif(false); setShowDropdown(false); }}
          className="w-full pr-9 py-2.5 rounded-xl text-sm transition-all duration-200"
          style={{
            paddingLeft: "2.25rem",
            background: s.input,
            border: searchFocused ? "1px solid #06b6d4" : `1px solid ${s.border}`,
            color: s.text,
            outline: "none",
          }}
          autoComplete="off"
        />
        {/* Clear button */}
        {search && (
          <button
            onClick={() => { setSearch(""); setSearchFocused(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
            style={{ zIndex: 1 }}
            aria-label="Clear search"
          >
            <FaTimes className="text-xs" />
          </button>
        )}

        {/* ── Search results panel ── */}
        <AnimatePresence>
          {showSearchPanel && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 top-12 w-full rounded-2xl overflow-hidden z-50"
              style={{
                background: "rgba(9,14,30,0.98)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(6,182,212,0.2)",
                boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
                maxHeight: 400,
                overflowY: "auto",
              }}
            >
              {searchResults.length === 0 ? (
                /* No results state */
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                    style={{ background: "rgba(6,182,212,0.1)" }}
                  >
                    <FaSearch className="text-cyan-500 text-lg" />
                  </div>
                  <p className="text-white font-semibold text-sm">No results found</p>
                  <p className="text-slate-500 text-xs mt-1">
                    Try searching for "Medicine", "Reports" or "Hospitals"
                  </p>
                </div>
              ) : (
                /* Grouped results */
                <div className="py-2">
                  {Object.entries(grouped).map(([group, items]) => (
                    <div key={group}>
                      <p className="px-4 py-2 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                        {group}
                      </p>
                      {items.map((item) => (
                        <button
                          key={`${item.label}-${item.path}`}
                          onClick={() => handleSearchSelect(item.path)}
                          className="w-full flex items-center gap-3 px-4 py-2.5 transition-all duration-100 text-left"
                          style={{ background: "transparent" }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "rgba(6,182,212,0.06)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                          }}
                        >
                          {/* Icon */}
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0"
                            style={{ background: `${item.color}15`, color: item.color }}
                          >
                            {item.icon}
                          </span>

                          {/* Label + desc with query highlight */}
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-white text-sm font-medium truncate"
                              dangerouslySetInnerHTML={{
                                __html: item.label.replace(
                                  new RegExp(`(${trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"),
                                  '<mark style="background:rgba(6,182,212,0.25);color:#06b6d4;border-radius:2px;padding:0 1px">$1</mark>'
                                ),
                              }}
                            />
                            <p className="text-slate-500 text-xs truncate">{item.desc}</p>
                          </div>

                          {/* Arrow hint */}
                          <span className="text-slate-600 text-xs flex-shrink-0">›</span>
                        </button>
                      ))}
                    </div>
                  ))}

                  {/* Footer */}
                  <div
                    className="px-4 py-2.5 flex items-center gap-2"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                  >
                    <kbd
                      className="px-1.5 py-0.5 rounded text-xs font-mono"
                      style={{ background: "rgba(255,255,255,0.08)", color: "#64748b" }}
                    >
                      Esc
                    </kbd>
                    <span className="text-slate-600 text-xs">to close</span>
                    <span className="text-slate-700 text-xs ml-auto">
                      {searchResults.length} result{searchResults.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Right: Actions ── */}
      <div className="flex items-center gap-3">

        {/* Theme Toggle */}
        <motion.button
          id="theme-toggle-btn"
          onClick={toggleTheme}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          className="user-theme-toggle"
          aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.span
                key="sun"
                initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0,   scale: 1   }}
                exit={{    opacity: 0, rotate:  90, scale: 0.6 }}
                transition={{ duration: 0.2 }}
              >
                <FaSun className="text-amber-400 text-sm" />
              </motion.span>
            ) : (
              <motion.span
                key="moon"
                initial={{ opacity: 0, rotate: 90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0,  scale: 1   }}
                exit={{    opacity: 0, rotate: -90, scale: 0.6 }}
                transition={{ duration: 0.2 }}
              >
                <FaMoon className="text-slate-500 text-sm" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            id="notif-btn"
            onClick={() => { setShowNotif(!showNotif); setShowDropdown(false); setSearchFocused(false); }}
            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all duration-200"
            style={{ background: "rgba(255,255,255,0.06)" }}
            aria-label="Notifications"
          >
            <FaBell />
            {unreadCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotif && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 top-12 w-80 rounded-2xl overflow-hidden z-50"
                style={{
                  background: "rgba(9,14,30,0.98)",
                  backdropFilter: "blur(20px)",
                  border: "1px solid rgba(6,182,212,0.2)",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
                }}
              >
                <div
                  className="flex items-center justify-between px-5 py-4"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <h3 className="text-white font-bold text-sm">{t("navbar.notifications")}</h3>
                  {unreadCount > 0 ? (
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(6,182,212,0.15)", color: "#06b6d4" }}
                    >
                      {unreadCount} new
                    </span>
                  ) : (
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}
                    >
                      All caught up ✓
                    </span>
                  )}
                </div>

                <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="px-5 py-4 flex items-start gap-3 hover:bg-white/[0.03] transition-colors cursor-pointer"
                    >
                      <div
                        className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                        style={{
                          background: n.unread ? n.color : "transparent",
                          border: n.unread ? "none" : "1px solid #475569",
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-semibold">{n.title}</p>
                        <p className="text-slate-400 text-xs mt-0.5">{n.message}</p>
                        <p className="text-slate-600 text-xs mt-1">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-5 py-3" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <button
                    className="w-full text-xs font-semibold text-center py-2 rounded-lg transition-colors hover:text-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ color: unreadCount > 0 ? "#06b6d4" : "#475569" }}
                    disabled={unreadCount === 0}
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.map((n) => ({ ...n, unread: false }))
                      )
                    }
                  >
                    {unreadCount > 0 ? t("navbar.markAllRead") : t("navbar.noNotifications")}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Avatar + Dropdown ── */}
        <div className="relative" ref={dropdownRef}>
          <button
            id="avatar-btn"
            onClick={() => { setShowDropdown(!showDropdown); setShowNotif(false); setSearchFocused(false); }}
            className="flex items-center gap-2 cursor-pointer group focus:outline-none"
            aria-label="User menu"
            aria-expanded={showDropdown}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-sm transition-all duration-200 group-hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #06b6d4, #8b5cf6)",
                boxShadow: showDropdown
                  ? "0 0 0 2px rgba(6,182,212,0.5), 0 4px 15px rgba(6,182,212,0.3)"
                  : "0 4px 15px rgba(6,182,212,0.3)",
              }}
            >
              {initials}
            </div>
            <div className="hidden lg:flex flex-col items-start">
              <p className="text-white text-sm font-semibold leading-none">{user?.name || "User"}</p>
              <p className="text-slate-500 text-xs mt-0.5">Premium Plan</p>
            </div>
            <motion.div
              animate={{ rotate: showDropdown ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className="hidden lg:block"
            >
              <FaChevronDown className="text-slate-500 text-xs" />
            </motion.div>
          </button>

          <AnimatePresence>
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="absolute right-0 top-14 w-56 rounded-2xl overflow-hidden z-50"
                style={{
                  background: "rgba(9,14,30,0.98)",
                  backdropFilter: "blur(24px)",
                  WebkitBackdropFilter: "blur(24px)",
                  border: "1px solid rgba(6,182,212,0.18)",
                  boxShadow: "0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(6,182,212,0.06)",
                }}
              >
                {/* User info header */}
                <div
                  className="flex items-center gap-3 px-4 py-4"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)" }}
                  >
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-bold truncate">{user?.name || "User"}</p>
                    <p className="text-slate-500 text-xs truncate">{user?.email || ""}</p>
                  </div>
                </div>

                {/* Nav items */}
                <div className="py-2">
                  {dropdownItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all duration-150"
                      style={{ color: "#94a3b8" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = `${item.color}10`;
                        e.currentTarget.style.color = item.color;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "#94a3b8";
                      }}
                    >
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-xs"
                        style={{ background: `${item.color}15`, color: item.color }}
                      >
                        {item.icon}
                      </span>
                      {item.path === "/profile" ? t("navbar.myProfile") : item.path === "/settings" ? t("nav.settings") : t("nav.dashboard")}
                    </Link>
                  ))}
                </div>

                {/* Logout */}
                <div
                  className="px-2 pb-2"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-150 mt-1"
                    style={{ color: "#94a3b8" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(239,68,68,0.1)";
                      e.currentTarget.style.color = "#f87171";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = "#94a3b8";
                    }}
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-xs"
                      style={{ background: "rgba(239,68,68,0.12)", color: "#f87171" }}
                    >
                      <FaSignOutAlt />
                    </span>
                    {t("nav.logout")}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

export default DashboardNavbar;
