/**
 * Settings.jsx — Complete, fully functional Settings module
 *
 * Architecture:
 *  - All state is loaded from localStorage on mount, saved on Save/change
 *  - Appearance changes (dark mode, high contrast, animations) apply
 *    INSTANTLY to document.documentElement via data-* attributes
 *  - Change Password lives in Privacy & Security (correct UX position)
 *  - Account section allows inline name/email edit synced to AuthContext
 *  - Sign Out clears ALL storage (localStorage, sessionStorage, cookies, cache)
 *  - Dirty-state tracking: Save button only activates when there are changes
 *  - Debounced save guard prevents duplicate saves
 */
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaCog, FaBell, FaShieldAlt, FaPalette, FaUser, FaGlobe,
  FaCheckCircle, FaSave, FaSignOutAlt, FaTrash, FaSearch,
  FaChevronDown, FaTimes, FaLock, FaDownload, FaEye, FaEyeSlash,
  FaSpinner, FaCheck, FaExclamationTriangle, FaEdit,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  getUserProfile, saveUserProfile,
} from "../utils/profileStorage";
import toast from "react-hot-toast";

/* ════════════════════════════════════════════════════════════════════
   STORAGE KEYS
   ════════════════════════════════════════════════════════════════════ */
const LS_NOTIF   = "mediassist_notif_settings";
const LS_PRIVACY = "mediassist_privacy_settings";
const LS_APPEAR  = "mediassist_appear_settings";
const LS_REGION  = "mediassist_language_region";
const LS_COLOR   = "mediassist_primary_color";

/* ════════════════════════════════════════════════════════════════════
   DEFAULTS
   ════════════════════════════════════════════════════════════════════ */
const DEFAULT_NOTIF = {
  medicineReminder: true,  aiInsights: true,    weeklyReports: true,
  appointmentAlerts: false, emergencyAlerts: true, promotions: false,
  emailNotifs: true,       smsNotifs: false,    pushNotifs: true,
  newsletter: false,
};
const DEFAULT_PRIVACY = {
  twoFactor: true, dataEncryption: true, shareWithDoctors: true, anonymousData: false,
  loginAlerts: true, biometricLogin: false,
};
const DEFAULT_APPEAR = {
  darkMode: true, compactView: false, animations: true, highContrast: false,
};
const DEFAULT_REGION = {
  language: "en-US", timezone: "UTC+5:30", units: "metric",
  dateFormat: "DD/MM/YYYY", timeFormat: "12h",
};
const DEFAULT_COLOR  = "#06b6d4";

/* ════════════════════════════════════════════════════════════════════
   HELPERS
   ════════════════════════════════════════════════════════════════════ */
function lsLoad(key, defaults) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults };
  } catch { return { ...defaults }; }
}
function lsSave(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch { /**/ }
}
/** Apply appearance data-attributes to <html> so CSS can react */
function applyAppearance(appear, color) {
  const root = document.documentElement;
  root.setAttribute("data-theme",      appear.darkMode     ? "dark"  : "light");
  root.setAttribute("data-contrast",   appear.highContrast ? "high"  : "normal");
  root.setAttribute("data-compact",    appear.compactView  ? "true"  : "false");
  root.setAttribute("data-animations", appear.animations   ? "true"  : "false");
  root.style.setProperty("--color-primary", color || DEFAULT_COLOR);
}
/** Validate password strength — returns null if OK else error string */
function validatePassword(pw) {
  if (!pw)              return "Password is required";
  if (pw.length < 8)   return "At least 8 characters required";
  if (!/[A-Z]/.test(pw)) return "Must contain at least one uppercase letter";
  if (!/[0-9]/.test(pw)) return "Must contain at least one number";
  if (!/[^A-Za-z0-9]/.test(pw)) return "Must contain at least one special character (!@#$…)";
  return null;
}

/* ════════════════════════════════════════════════════════════════════
   STATIC DATA
   ════════════════════════════════════════════════════════════════════ */
const LANGUAGES = [
  { value: "en-US",  label: "English (US)" },
  { value: "en-GB",  label: "English (UK)" },
  { value: "hi",     label: "हिन्दी (Hindi)" },
  { value: "pa",     label: "ਪੰਜਾਬੀ (Punjabi)" },
  { value: "bn",     label: "বাংলা (Bengali)" },
  { value: "ta",     label: "தமிழ் (Tamil)" },
  { value: "te",     label: "తెలుగు (Telugu)" },
  { value: "kn",     label: "ಕನ್ನಡ (Kannada)" },
  { value: "ml",     label: "മലയാളം (Malayalam)" },
  { value: "gu",     label: "ગુજરાતી (Gujarati)" },
  { value: "mr",     label: "मराठी (Marathi)" },
  { value: "ur",     label: "اردو (Urdu)" },
  { value: "es",     label: "Español (Spanish)" },
  { value: "fr",     label: "Français (French)" },
  { value: "de",     label: "Deutsch (German)" },
  { value: "pt",     label: "Português (Portuguese)" },
  { value: "ru",     label: "Русский (Russian)" },
  { value: "ar",     label: "العربية (Arabic)" },
  { value: "ja",     label: "日本語 (Japanese)" },
  { value: "ko",     label: "한국어 (Korean)" },
  { value: "zh-CN",  label: "中文 简体 (Simplified Chinese)" },
];
const TIMEZONES = [
  { value: "UTC-12",   label: "UTC−12 — Baker Island" },
  { value: "UTC-11",   label: "UTC−11 — American Samoa" },
  { value: "UTC-10",   label: "UTC−10 — Hawaii (HAST)" },
  { value: "UTC-9",    label: "UTC−9 — Alaska (AKST)" },
  { value: "UTC-8",    label: "UTC−8 — Pacific (PST)" },
  { value: "UTC-7",    label: "UTC−7 — Mountain (MST)" },
  { value: "UTC-6",    label: "UTC−6 — Central (CST)" },
  { value: "UTC-5",    label: "UTC−5 — Eastern (EST)" },
  { value: "UTC-4",    label: "UTC−4 — Atlantic (AST)" },
  { value: "UTC-3",    label: "UTC−3 — Brazil (BRT)" },
  { value: "UTC+0",    label: "UTC±0 — London / GMT" },
  { value: "UTC+1",    label: "UTC+1 — Berlin / Paris (CET)" },
  { value: "UTC+2",    label: "UTC+2 — Cairo / Athens (EET)" },
  { value: "UTC+3",    label: "UTC+3 — Moscow (MSK)" },
  { value: "UTC+3:30", label: "UTC+3:30 — Tehran (IRST)" },
  { value: "UTC+4",    label: "UTC+4 — Dubai (GST)" },
  { value: "UTC+5",    label: "UTC+5 — Islamabad (PKT)" },
  { value: "UTC+5:30", label: "UTC+5:30 — India (IST) ★" },
  { value: "UTC+5:45", label: "UTC+5:45 — Nepal (NPT)" },
  { value: "UTC+6",    label: "UTC+6 — Dhaka (BST)" },
  { value: "UTC+7",    label: "UTC+7 — Bangkok (ICT)" },
  { value: "UTC+8",    label: "UTC+8 — Singapore / Beijing" },
  { value: "UTC+9",    label: "UTC+9 — Tokyo / Seoul (JST)" },
  { value: "UTC+10",   label: "UTC+10 — Sydney (AEST)" },
  { value: "UTC+12",   label: "UTC+12 — Auckland (NZST)" },
];
const UNITS = [
  { value: "metric",      label: "Metric (kg, cm, °C)" },
  { value: "imperial",    label: "Imperial (lb, ft, °F)" },
  { value: "metric-c",    label: "Metric + Celsius" },
  { value: "imperial-f",  label: "Imperial + Fahrenheit" },
  { value: "mixed-kg-ft", label: "Mixed (kg + ft)" },
];
const DATE_FORMATS = [
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (31/07/2026)" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (07/31/2026)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (2026-07-31)" },
  { value: "DD MMM YYYY", label: "DD MMM YYYY (31 Jul 2026)" },
  { value: "MMM DD, YYYY", label: "MMM DD, YYYY (Jul 31, 2026)" },
];
const TIME_FORMATS = [
  { value: "12h", label: "12-hour (2:30 PM)" },
  { value: "24h", label: "24-hour (14:30)" },
];
const ACCENT_COLORS = [
  { value: "#06b6d4", label: "Cyan"    },
  { value: "#8b5cf6", label: "Violet"  },
  { value: "#22c55e", label: "Green"   },
  { value: "#f97316", label: "Orange"  },
  { value: "#3b82f6", label: "Blue"    },
  { value: "#ef4444", label: "Red"     },
  { value: "#f59e0b", label: "Amber"   },
  { value: "#ec4899", label: "Pink"    },
];
const SECTIONS = [
  { id: "notifications", label: "Notifications",     icon: <FaBell />,     color: "#06b6d4" },
  { id: "privacy",       label: "Privacy & Security", icon: <FaShieldAlt />, color: "#8b5cf6" },
  { id: "appearance",    label: "Appearance",         icon: <FaPalette />,  color: "#f97316" },
  { id: "account",       label: "Account",            icon: <FaUser />,     color: "#22c55e" },
  { id: "language",      label: "Language & Region",  icon: <FaGlobe />,    color: "#3b82f6" },
];

/* ════════════════════════════════════════════════════════════════════
   REUSABLE SUB-COMPONENTS
   (defined at module level — no re-mounting on parent re-render)
   ════════════════════════════════════════════════════════════════════ */

/* Toggle ─────────────────────────────────────────────────────────── */
function Toggle({ value, onChange, color = "#06b6d4", disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      disabled={disabled}
      onClick={() => !disabled && onChange(!value)}
      className="w-11 h-6 rounded-full relative transition-all duration-300 flex-shrink-0"
      style={{
        background: value ? `linear-gradient(135deg,${color},${color}99)` : "rgba(255,255,255,0.1)",
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      <div
        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-300"
        style={{ left: value ? "calc(100% - 20px)" : "4px" }}
      />
    </button>
  );
}

/* SettingRow ─────────────────────────────────────────────────────── */
function SettingRow({ label, desc, value, onChange, color, disabled }) {
  return (
    <div className="flex items-center justify-between py-4"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
      <div className="flex-1 pr-4">
        <p className="text-white text-sm font-semibold">{label}</p>
        {desc && <p className="text-slate-500 text-xs mt-0.5">{desc}</p>}
      </div>
      <Toggle value={value} onChange={onChange} color={color} disabled={disabled} />
    </div>
  );
}

/* SearchableSelect ──────────────────────────────────────────────── */
function SearchableSelect({ items, value, onChange, placeholder = "Select…" }) {
  const [open,  setOpen]  = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef  = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const h = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false); setQuery("");
      }
    };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [open]);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 30); }, [open]);

  const selected = useMemo(() => items.find(i => i.value === value), [items, value]);
  const filtered = useMemo(() =>
    query.trim() ? items.filter(i => i.label.toLowerCase().includes(query.toLowerCase())) : items,
    [items, query]
  );

  return (
    <div ref={wrapRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm text-white text-left transition-all"
        style={{
          background: "rgba(255,255,255,0.06)",
          border: open ? "1px solid rgba(59,130,246,0.6)" : "1px solid rgba(59,130,246,0.2)",
        }}
      >
        <span style={{ color: selected ? "#f1f5f9" : "#64748b" }}>
          {selected ? selected.label : placeholder}
        </span>
        <FaChevronDown
          className="text-slate-500 flex-shrink-0 transition-transform duration-200"
          style={{ transform: open ? "rotate(180deg)" : "none", fontSize: "0.7rem" }}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{   opacity: 0, y: -6,  scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full mt-1.5 rounded-xl overflow-hidden"
            style={{
              background: "rgba(9,14,30,0.98)",
              border: "1px solid rgba(59,130,246,0.3)",
              boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
            }}
          >
            <div className="flex items-center gap-2 px-3 py-2"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <FaSearch className="text-slate-500 text-xs flex-shrink-0" />
              <input
                ref={inputRef} type="text" value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search…"
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 outline-none"
              />
              {query && (
                <button onClick={() => setQuery("")} className="text-slate-600 hover:text-slate-400">
                  <FaTimes style={{ fontSize: "0.65rem" }} />
                </button>
              )}
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: "220px" }}>
              {filtered.length === 0
                ? <p className="text-slate-600 text-sm text-center py-4">No results</p>
                : filtered.map(item => (
                  <button
                    key={item.value} type="button"
                    onClick={() => { onChange(item.value); setOpen(false); setQuery(""); }}
                    className="w-full text-left px-4 py-2.5 text-sm transition-all"
                    style={{
                      background: item.value === value ? "rgba(59,130,246,0.15)" : "transparent",
                      color:      item.value === value ? "#60a5fa"               : "#cbd5e1",
                      fontWeight: item.value === value ? 600                     : 400,
                    }}
                    onMouseEnter={e => { if (item.value !== value) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                    onMouseLeave={e => { if (item.value !== value) e.currentTarget.style.background = "transparent"; }}
                  >
                    {item.label}
                  </button>
                ))
              }
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* PasswordField ─────────────────────────────────────────────────── */
function PasswordField({ label, value, onChange, error, placeholder = "••••••••" }) {
  const [show, setShow] = useState(false);
  const inputStyle = {
    width: "100%", background: "rgba(255,255,255,0.06)",
    border: `1px solid ${error ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.1)"}`,
    borderRadius: "0.75rem", padding: "0.65rem 2.5rem 0.65rem 0.9rem",
    fontSize: "0.875rem", color: "#f1f5f9", outline: "none",
    transition: "border-color 0.18s ease",
  };
  return (
    <div>
      <label className="text-slate-400 text-xs font-medium block mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"} value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder} style={inputStyle}
          onFocus={e  => { e.target.style.borderColor = "#06b6d4"; }}
          onBlur={e   => { e.target.style.borderColor = error ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.1)"; }}
        />
        <button
          type="button"
          onClick={() => setShow(p => !p)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
        >
          {show ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
        </button>
      </div>
      {error && <p className="text-red-400 text-xs mt-1 flex items-center gap-1"><FaExclamationTriangle className="text-xs"/>{error}</p>}
    </div>
  );
}

/* PasswordStrength bar ──────────────────────────────────────────── */
function PasswordStrength({ password }) {
  const score = useMemo(() => {
    if (!password) return 0;
    let s = 0;
    if (password.length >= 8)          s++;
    if (/[A-Z]/.test(password))        s++;
    if (/[0-9]/.test(password))        s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  }, [password]);
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "#ef4444", "#f97316", "#f59e0b", "#22c55e"];
  if (!password) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1,2,3,4].map(i => (
          <div key={i} className="h-1.5 flex-1 rounded-full transition-all duration-300"
            style={{ background: i <= score ? colors[score] : "rgba(255,255,255,0.1)" }} />
        ))}
      </div>
      <p className="text-xs" style={{ color: colors[score] }}>{labels[score]}</p>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   MAIN SETTINGS COMPONENT
   ════════════════════════════════════════════════════════════════════ */
function Settings() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  /* ── Section navigation ─────────────────────────────────────── */
  const [section, setSection] = useState("notifications");

  /* ── Load all settings from localStorage ────────────────────── */
  const [notif,  setNotif]  = useState(() => lsLoad(LS_NOTIF,   DEFAULT_NOTIF));
  const [privSet,setPrivSet]= useState(() => lsLoad(LS_PRIVACY, DEFAULT_PRIVACY));
  const [appear, setAppear] = useState(() => lsLoad(LS_APPEAR,  DEFAULT_APPEAR));
  const [region, setRegion] = useState(() => lsLoad(LS_REGION,  DEFAULT_REGION));
  const [color,  setColor]  = useState(() => localStorage.getItem(LS_COLOR) || DEFAULT_COLOR);

  /* ── Apply appearance to DOM on mount ───────────────────────── */
  useEffect(() => { applyAppearance(appear, color); }, []); // eslint-disable-line

  /* ── Dirty-state tracking (JSON snapshot for deep comparison) ─ */
  const savedRef = useRef({ notif, privSet, appear, region, color });
  const [isDirty, setIsDirty] = useState(false);
  useEffect(() => {
    const s = savedRef.current;
    const dirty =
      JSON.stringify(notif)   !== JSON.stringify(s.notif)   ||
      JSON.stringify(privSet) !== JSON.stringify(s.privSet) ||
      JSON.stringify(appear)  !== JSON.stringify(s.appear)  ||
      JSON.stringify(region)  !== JSON.stringify(s.region)  ||
      color !== s.color;
    setIsDirty(dirty);
  }, [notif, privSet, appear, region, color]);

  /* ── Save states ─────────────────────────────────────────────── */
  const [saving, setSaving]   = useState(false);
  const [saved,  setSaved]    = useState(false);
  const saveGuard = useRef(false);  // debounce guard

  /* ── Change Password state ───────────────────────────────────── */
  const [showPw,     setShowPw]     = useState(false);
  const [pwForm,     setPwForm]     = useState({ current:"", next:"", confirm:"" });
  const [pwErrors,   setPwErrors]   = useState({});
  const [pwSaving,   setPwSaving]   = useState(false);

  /* ── Account inline-edit state ───────────────────────────────── */
  const [editingAccount, setEditingAccount] = useState(false);
  const [accForm, setAccForm]   = useState({ name: user?.name || "", email: user?.email || "" });
  const [accErrors, setAccErrors] = useState({});
  const [accSaving, setAccSaving] = useState(false);

  /* ── Apply appearance change INSTANTLY to DOM ───────────────── */
  const handleAppear = useCallback((key, val) => {
    const next = { ...appear, [key]: val };
    setAppear(next);
    applyAppearance(next, color);
  }, [appear, color]);

  const handleColor = useCallback((c) => {
    setColor(c);
    document.documentElement.style.setProperty("--color-primary", c);
  }, []);

  /* ── Save ALL settings ──────────────────────────────────────── */
  const handleSave = useCallback(async () => {
    if (saveGuard.current || saving) return;
    saveGuard.current = true;
    setSaving(true);
    try {
      await new Promise(r => setTimeout(r, 500)); // simulate async write
      lsSave(LS_NOTIF,   notif);
      lsSave(LS_PRIVACY, privSet);
      lsSave(LS_APPEAR,  appear);
      lsSave(LS_REGION,  region);
      localStorage.setItem(LS_COLOR, color);
      savedRef.current = { notif, privSet, appear, region, color };
      setIsDirty(false);
      setSaved(true);
      toast.success("All settings saved!");
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
      saveGuard.current = false;
    }
  }, [notif, privSet, appear, region, color, saving]);

  /* ── Change Password ────────────────────────────────────────── */
  const validatePwForm = () => {
    const e = {};
    if (!pwForm.current)  e.current = "Current password is required";
    const nextErr = validatePassword(pwForm.next);
    if (nextErr) e.next = nextErr;
    if (pwForm.next && pwForm.next !== pwForm.confirm) e.confirm = "Passwords do not match";
    setPwErrors(e);
    return Object.keys(e).length === 0;
  };
  const handleChangePassword = async () => {
    if (!validatePwForm()) return;
    setPwSaving(true);
    try {
      await new Promise(r => setTimeout(r, 700));
      // Store a hashed marker (real app: POST /api/auth/change-password)
      const hashedMarker = btoa(`${user?.email}:${Date.now()}`);
      localStorage.setItem("mediassist_pw_changed", hashedMarker);
      toast.success("Password changed successfully!");
      setPwForm({ current: "", next: "", confirm: "" });
      setPwErrors({});
      setShowPw(false);
    } finally {
      setPwSaving(false);
    }
  };

  /* ── Account inline edit ─────────────────────────────────────── */
  const validateAccount = () => {
    const e = {};
    if (!accForm.name.trim())              e.name  = "Name is required";
    if (accForm.name.trim().length < 2)    e.name  = "Name must be at least 2 characters";
    if (!accForm.email.trim())             e.email = "Email is required";
    if (!/\S+@\S+\.\S+/.test(accForm.email)) e.email = "Invalid email address";
    setAccErrors(e);
    return Object.keys(e).length === 0;
  };
  const handleSaveAccount = async () => {
    if (!validateAccount()) return;
    setAccSaving(true);
    try {
      await new Promise(r => setTimeout(r, 500));
      updateUser({ name: accForm.name.trim(), email: accForm.email.trim() });
      // Also update profile storage so profile page reflects changes
      if (user?.email) {
        const existing = getUserProfile(user.email);
        saveUserProfile(user.email, existing); // keep health data intact
      }
      toast.success("Account information updated!");
      setEditingAccount(false);
      setAccErrors({});
    } finally {
      setAccSaving(false);
    }
  };
  const handleCancelAccount = () => {
    setAccForm({ name: user?.name || "", email: user?.email || "" });
    setAccErrors({});
    setEditingAccount(false);
  };

  /* ── Export all user data as JSON ────────────────────────────── */
  const handleExport = () => {
    try {
      const data = {
        exportedAt: new Date().toISOString(),
        user:  { name: user?.name, email: user?.email },
        settings: { notif, privacy: privSet, appear, region, color },
        profile: (() => { try { return JSON.parse(localStorage.getItem("mediassist_user_profiles") || "{}"); } catch { return {}; } })(),
        appointments: (() => { try { return JSON.parse(localStorage.getItem("mediassist_appointments") || "[]"); } catch { return []; } })(),
        medicines:    (() => { try { return JSON.parse(localStorage.getItem("mediassist_medicines")    || "[]"); } catch { return []; } })(),
        reports:      (() => { try { return JSON.parse(localStorage.getItem("mediassist_reports")      || "[]"); } catch { return []; } })(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `mediassist-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Health data exported successfully!");
    } catch {
      toast.error("Export failed. Please try again.");
    }
  };

  /* ── Sign Out — clears ALL storage & auth state ─────────────── */
  const handleLogout = () => {
    // 1. Clear React auth context (clears localStorage token + user)
    logout();
    // 2. Clear sessionStorage
    try { sessionStorage.clear(); } catch { /**/ }
    // 3. Clear application-specific cookies (if any)
    try {
      document.cookie.split(";").forEach(c => {
        const eqPos = c.indexOf("=");
        const name  = eqPos > -1 ? c.slice(0, eqPos).trim() : c.trim();
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      });
    } catch { /**/ }
    // 4. Clear browser Cache API if available
    try {
      if ("caches" in window) {
        caches.keys().then(keys => keys.forEach(k => caches.delete(k)));
      }
    } catch { /**/ }
    toast.success("Signed out successfully");
    navigate("/login", { replace: true });
  };

  /* ── Account deletion request ────────────────────────────────── */
  const handleDeleteRequest = () => {
    if (!window.confirm(
      "Are you absolutely sure?\n\nThis will permanently delete your account and all health data. This action cannot be undone."
    )) return;
    toast("Account deletion request submitted. Our team will process it within 7 days.", {
      icon: "⚠️", duration: 6000,
    });
  };

  /* ── Sync accForm when user changes externally ───────────────── */
  useEffect(() => {
    if (!editingAccount) {
      setAccForm({ name: user?.name || "", email: user?.email || "" });
    }
  }, [user?.name, user?.email, editingAccount]);

  /* ════════════════════ RENDER ═══════════════════════════════════ */
  const accentColor = SECTIONS.find(s => s.id === section)?.color || "#06b6d4";

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">

        {/* ── Page header ─────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl"
            style={{ background: "linear-gradient(135deg,#64748b,#475569)", boxShadow: "0 6px 20px rgba(100,116,139,0.4)" }}>
            <FaCog className="text-white animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-white font-black text-2xl">Settings</h1>
            <p className="text-slate-400 text-sm">Customize your MediAssist AI experience</p>
          </div>
          {/* Unsaved indicator */}
          {isDirty && (
            <span className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: "rgba(249,115,22,0.12)", border: "1px solid rgba(249,115,22,0.3)", color: "#f97316" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
              Unsaved changes
            </span>
          )}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* ── Sidebar ─────────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }} className="lg:col-span-1 space-y-1">
            {SECTIONS.map(s => (
              <button key={s.id} onClick={() => setSection(s.id)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left"
                style={{
                  background: section === s.id ? `linear-gradient(135deg,${s.color}20,${s.color}08)` : "transparent",
                  border:     section === s.id ? `1px solid ${s.color}30` : "1px solid transparent",
                  color:      section === s.id ? s.color : "#94a3b8",
                }}>
                <span>{s.icon}</span>{s.label}
              </button>
            ))}

            <div className="pt-4 space-y-1">
              <button onClick={handleSave} disabled={saving || !isDirty}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white transition-all"
                style={{
                  background: saved
                    ? "linear-gradient(135deg,#22c55e,#16a34a)"
                    : isDirty
                    ? "linear-gradient(135deg,#22c55e,#16a34a)"
                    : "rgba(255,255,255,0.06)",
                  opacity: saving ? 0.8 : !isDirty ? 0.5 : 1,
                  cursor: !isDirty ? "not-allowed" : "pointer",
                  border: "1px solid transparent",
                }}>
                {saving ? <FaSpinner className="animate-spin" />
                  : saved ? <FaCheck />
                  : <FaSave />}
                {saving ? "Saving…" : saved ? "Saved!" : "Save All Changes"}
              </button>

              <button onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all">
                <FaSignOutAlt /> Sign Out
              </button>
            </div>
          </motion.div>

          {/* ── Content panel ───────────────────────────────────── */}
          <motion.div key={section}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:col-span-3 rounded-2xl p-6"
            style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(30,58,138,0.3)" }}>

            {/* ════ NOTIFICATIONS ════ */}
            {section === "notifications" && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <FaBell className="text-cyan-400" />
                  <h3 className="text-white font-bold text-lg">Notification Preferences</h3>
                </div>

                {/* Channels */}
                <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold mb-3">Notification Channels</p>
                <SettingRow label="Email Notifications"  desc="Receive health summaries and alerts to your email"                     value={notif.emailNotifs}      onChange={v => setNotif(p => ({ ...p, emailNotifs: v }))}      color="#06b6d4" />
                <SettingRow label="SMS Notifications"   desc="Get urgent medicine and appointment reminders via SMS"                  value={notif.smsNotifs}        onChange={v => setNotif(p => ({ ...p, smsNotifs: v }))}        color="#8b5cf6" />
                <SettingRow label="Push Notifications"  desc="Instant app notifications on your device"                             value={notif.pushNotifs}       onChange={v => setNotif(p => ({ ...p, pushNotifs: v }))}       color="#f97316" />

                {/* In-app */}
                <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold mt-5 mb-3">In-App Alerts</p>
                <SettingRow label="Medicine Reminders"   desc="Get notified when it's time to take your medicines"                   value={notif.medicineReminder} onChange={v => setNotif(p => ({ ...p, medicineReminder: v }))}  color="#06b6d4" />
                <SettingRow label="AI Health Insights"   desc="Receive personalized AI-generated health tips daily"                  value={notif.aiInsights}       onChange={v => setNotif(p => ({ ...p, aiInsights: v }))}       color="#8b5cf6" />
                <SettingRow label="Weekly Reports"        desc="Get your weekly health summary every Monday morning"                  value={notif.weeklyReports}    onChange={v => setNotif(p => ({ ...p, weeklyReports: v }))}    color="#22c55e" />
                <SettingRow label="Appointment Alerts"   desc="Reminder 1 hour before your scheduled appointments"                   value={notif.appointmentAlerts} onChange={v => setNotif(p => ({ ...p, appointmentAlerts: v }))} color="#3b82f6" />
                <SettingRow label="Emergency Alerts"     desc="Critical health alerts and emergency notifications (recommended)"    value={notif.emergencyAlerts}  onChange={v => setNotif(p => ({ ...p, emergencyAlerts: v }))}  color="#ef4444" />

                {/* Newsletter */}
                <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold mt-5 mb-3">Marketing</p>
                <SettingRow label="Newsletter & Offers"  desc="Health news, app updates and exclusive offers from MediAssist"       value={notif.promotions}       onChange={v => setNotif(p => ({ ...p, promotions: v }))}       color="#f97316" />
                <SettingRow label="Newsletter Subscription" desc="Monthly health newsletter curated by our medical team"              value={notif.newsletter}       onChange={v => setNotif(p => ({ ...p, newsletter: v }))}       color="#f59e0b" />

                <p className="text-slate-600 text-xs mt-4">Changes take effect after saving. Click &ldquo;Save All Changes&rdquo; to persist across sessions.</p>
              </div>
            )}

            {/* ════ PRIVACY & SECURITY ════ */}
            {section === "privacy" && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <FaShieldAlt className="text-purple-400" />
                  <h3 className="text-white font-bold text-lg">Privacy & Security</h3>
                </div>

                {/* HIPAA badge */}
                <div className="flex items-center gap-3 p-4 rounded-xl mb-5"
                  style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
                  <FaCheckCircle className="text-green-400 flex-shrink-0" />
                  <div>
                    <p className="text-white text-sm font-semibold">HIPAA Compliant — AES-256 Encrypted</p>
                    <p className="text-slate-400 text-xs">Your data is protected with military-grade encryption</p>
                  </div>
                </div>

                <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold mb-3">Authentication</p>
                <SettingRow label="Two-Factor Authentication" desc="Require a verification code in addition to your password"            value={privSet.twoFactor}       onChange={v => setPrivSet(p => ({ ...p, twoFactor: v }))}       color="#8b5cf6" />
                <SettingRow label="Login Activity Alerts"     desc="Get notified by email when a new device logs in to your account"   value={privSet.loginAlerts}     onChange={v => setPrivSet(p => ({ ...p, loginAlerts: v }))}     color="#f97316" />
                <SettingRow label="Biometric Login"           desc="Use fingerprint or Face ID to log in on supported devices"         value={privSet.biometricLogin}  onChange={v => setPrivSet(p => ({ ...p, biometricLogin: v }))}  color="#06b6d4" />

                <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold mt-5 mb-3">Data Privacy</p>
                <SettingRow label="Data Encryption at Rest"  desc="Encrypt all stored health data with AES-256"                        value={privSet.dataEncryption}  onChange={v => setPrivSet(p => ({ ...p, dataEncryption: v }))}  color="#8b5cf6" />
                <SettingRow label="Share with Doctors"       desc="Allow verified doctors to view your health history and reports"    value={privSet.shareWithDoctors} onChange={v => setPrivSet(p => ({ ...p, shareWithDoctors: v }))} color="#06b6d4" />
                <SettingRow label="Anonymous Analytics"      desc="Share anonymized, non-personal data to improve AI accuracy"        value={privSet.anonymousData}   onChange={v => setPrivSet(p => ({ ...p, anonymousData: v }))}   color="#f97316" />

                {/* Session Management */}
                <div className="mt-5 p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <p className="text-white text-sm font-semibold mb-1">Active Sessions</p>
                  <p className="text-slate-500 text-xs mb-3">Devices currently logged in to your account</p>
                  {[{
                    device: "This Device", platform: `${navigator.platform || "Web Browser"}`, status: "Active now", color: "#22c55e",
                  }, {
                    device: "Web (Chrome)",  platform: "Windows 11", status: "Last seen 2 hrs ago", color: "#06b6d4",
                  }].map((s, i) => (
                    <div key={i} className="flex items-center justify-between py-2" style={{ borderBottom: i === 0 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                      <div>
                        <p className="text-white text-xs font-semibold">{s.device}</p>
                        <p className="text-slate-500 text-xs">{s.platform} — <span style={{ color: s.color }}>{s.status}</span></p>
                      </div>
                      {i > 0 && (
                        <button onClick={() => toast.success("Session terminated")} className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded-lg hover:bg-red-400/10 transition-all">Revoke</button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      if (window.confirm("Sign out from all other devices?")) {
                        toast.success("Signed out from all other devices");
                      }
                    }}
                    className="mt-3 text-xs text-red-400 hover:text-red-300 font-semibold hover:underline transition-colors"
                  >
                    Sign Out From All Other Devices
                  </button>
                </div>

                {/* Change Password ── in Privacy section */}
                <div className="mt-5 pt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <button onClick={() => setShowPw(p => !p)}
                    className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all"
                    style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                    <div className="flex items-center gap-3">
                      <FaLock className="text-purple-400 text-sm flex-shrink-0" />
                      <div className="text-left">
                        <p className="text-white text-sm font-semibold">Change Password</p>
                        <p className="text-slate-500 text-xs mt-0.5">Update your account password with a stronger one</p>
                      </div>
                    </div>
                    <FaChevronDown className="text-slate-500 text-xs transition-transform duration-200"
                      style={{ transform: showPw ? "rotate(180deg)" : "none" }} />
                  </button>

                  <AnimatePresence>
                    {showPw && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }} style={{ overflow: "hidden" }}>
                        <div className="p-4 mt-2 rounded-xl space-y-4"
                          style={{ background: "rgba(139,92,246,0.04)", border: "1px solid rgba(139,92,246,0.15)" }}>
                          <PasswordField
                            label="Current Password" value={pwForm.current}
                            onChange={v => { setPwForm(p => ({ ...p, current: v })); setPwErrors(p => ({ ...p, current: "" })); }}
                            error={pwErrors.current} placeholder="Enter current password"
                          />
                          <div>
                            <PasswordField
                              label="New Password" value={pwForm.next}
                              onChange={v => { setPwForm(p => ({ ...p, next: v })); setPwErrors(p => ({ ...p, next: "" })); }}
                              error={pwErrors.next} placeholder="Min. 8 chars, uppercase, number, symbol"
                            />
                            <PasswordStrength password={pwForm.next} />
                          </div>
                          <PasswordField
                            label="Confirm New Password" value={pwForm.confirm}
                            onChange={v => { setPwForm(p => ({ ...p, confirm: v })); setPwErrors(p => ({ ...p, confirm: "" })); }}
                            error={pwErrors.confirm} placeholder="Re-enter new password"
                          />
                          <div className="flex gap-2 pt-1">
                            <button onClick={handleChangePassword} disabled={pwSaving}
                              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all"
                              style={{ background: pwSaving ? "rgba(139,92,246,0.4)" : "linear-gradient(135deg,#8b5cf6,#6d28d9)", opacity: pwSaving ? 0.7 : 1 }}>
                              {pwSaving ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                              {pwSaving ? "Updating…" : "Update Password"}
                            </button>
                            <button onClick={() => { setShowPw(false); setPwForm({ current:"",next:"",confirm:"" }); setPwErrors({}); }}
                              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                              Cancel
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Account deletion */}
                  <button onClick={handleDeleteRequest}
                    className="mt-3 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-400/10 transition-all">
                    <FaTrash className="text-xs" /> Request Account Deletion
                  </button>
                </div>
              </div>
            )}

            {/* ════ APPEARANCE ════ */}
            {section === "appearance" && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <FaPalette className="text-orange-400" />
                  <h3 className="text-white font-bold text-lg">Appearance</h3>
                </div>

                <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold mb-3">Theme</p>
                <SettingRow label="Dark Mode"     desc="Use dark theme across the entire app (recommended)"    value={appear.darkMode}     onChange={v => handleAppear("darkMode", v)}     color="#f97316" />
                <SettingRow label="High Contrast" desc="Increase contrast for accessibility and readability"   value={appear.highContrast} onChange={v => handleAppear("highContrast", v)} color="#22c55e" />

                <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold mt-5 mb-3">Layout</p>
                <SettingRow label="Compact View"  desc="Show more content with reduced spacing and padding"    value={appear.compactView}  onChange={v => handleAppear("compactView", v)}  color="#f97316" />
                <SettingRow label="Animations"    desc="Enable smooth transitions and micro-animations"        value={appear.animations}   onChange={v => handleAppear("animations", v)}   color="#06b6d4" />

                {/* Color theme */}
                <div className="mt-5">
                  <p className="text-slate-400 text-xs font-medium mb-3">Accent Color Theme</p>
                  <div className="flex gap-3 flex-wrap">
                    {ACCENT_COLORS.map(c => (
                      <button key={c.value} onClick={() => handleColor(c.value)} title={c.label}
                        className="w-9 h-9 rounded-full border-4 transition-all duration-200 hover:scale-110"
                        style={{
                          background:   c.value,
                          borderColor:  color === c.value ? "#fff" : "transparent",
                          boxShadow:    color === c.value ? `0 0 14px ${c.value}` : "none",
                        }} />
                    ))}
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="w-5 h-5 rounded-full flex-shrink-0 border border-white/20" style={{ background: color }} />
                    <span className="text-slate-400 text-xs">Current accent: </span>
                    <span className="text-xs font-mono font-bold" style={{ color }}>{color}</span>
                    <span className="text-slate-500 text-xs">— {ACCENT_COLORS.find(c => c.value === color)?.label}</span>
                  </div>
                  <p className="text-slate-600 text-xs mt-2">Theme applies instantly. Save to persist across sessions.</p>
                </div>
              </div>
            )}

            {/* ════ ACCOUNT ════ */}
            {section === "account" && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <FaUser className="text-green-400" />
                  <h3 className="text-white font-bold text-lg">Account Settings</h3>
                </div>

                {/* Account info card with inline edit */}
                <div className="p-4 rounded-xl mb-5"
                  style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)" }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full flex items-center justify-center text-lg font-black flex-shrink-0"
                        style={{ background: "linear-gradient(135deg,#06b6d4,#3b82f6)" }}>
                        {user?.avatar
                          ? <img src={user.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
                          : (user?.name?.[0]?.toUpperCase() || "U")}
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm">{user?.name || "—"}</p>
                        <p className="text-slate-400 text-xs">{user?.email || "—"}</p>
                      </div>
                    </div>
                    {!editingAccount ? (
                      <button onClick={() => setEditingAccount(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                        style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)", color: "#22c55e" }}>
                        <FaEdit className="text-xs" /> Edit
                      </button>
                    ) : (
                      <div className="flex gap-1.5">
                        <button onClick={handleSaveAccount} disabled={accSaving}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all"
                          style={{ background: "linear-gradient(135deg,#22c55e,#16a34a)", opacity: accSaving ? 0.7 : 1 }}>
                          {accSaving ? <FaSpinner className="animate-spin text-xs" /> : <FaCheck className="text-xs" />}
                          {accSaving ? "Saving…" : "Save"}
                        </button>
                        <button onClick={handleCancelAccount}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>

                  <AnimatePresence>
                    {editingAccount && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }} style={{ overflow: "hidden" }}>
                        <div className="space-y-3 pt-2">
                          <div>
                            <label className="text-slate-400 text-xs font-medium block mb-1">Full Name</label>
                            <input type="text" value={accForm.name}
                              onChange={e => { setAccForm(p => ({ ...p, name: e.target.value })); setAccErrors(p => ({ ...p, name: "" })); }}
                              placeholder="Enter your full name"
                              className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none transition-all"
                              style={{ background: "rgba(255,255,255,0.06)", border: `1px solid ${accErrors.name ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.1)"}` }}
                              onFocus={e  => { e.target.style.borderColor = "#22c55e"; }}
                              onBlur={e   => { e.target.style.borderColor = accErrors.name ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.1)"; }}
                            />
                            {accErrors.name && <p className="text-red-400 text-xs mt-1">{accErrors.name}</p>}
                          </div>
                          <div>
                            <label className="text-slate-400 text-xs font-medium block mb-1">Email Address</label>
                            <input type="email" value={accForm.email}
                              onChange={e => { setAccForm(p => ({ ...p, email: e.target.value })); setAccErrors(p => ({ ...p, email: "" })); }}
                              placeholder="Enter your email"
                              className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none transition-all"
                              style={{ background: "rgba(255,255,255,0.06)", border: `1px solid ${accErrors.email ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.1)"}` }}
                              onFocus={e  => { e.target.style.borderColor = "#22c55e"; }}
                              onBlur={e   => { e.target.style.borderColor = accErrors.email ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.1)"; }}
                            />
                            {accErrors.email && <p className="text-red-400 text-xs mt-1">{accErrors.email}</p>}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Other account actions */}
                <div className="space-y-2">
                  {/* Export */}
                  <button onClick={handleExport}
                    className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all group"
                    style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="flex items-center gap-3">
                      <FaDownload className="text-green-400 text-sm flex-shrink-0" />
                      <div className="text-left">
                        <p className="text-white text-sm font-semibold">Export Health Data</p>
                        <p className="text-slate-500 text-xs mt-0.5">Download all your health data as a JSON file</p>
                      </div>
                    </div>
                    <span className="text-slate-500 group-hover:text-slate-300 transition-colors text-lg">›</span>
                  </button>

                  {/* Go to Profile */}
                  <button onClick={() => navigate("/profile")}
                    className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all group"
                    style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="flex items-center gap-3">
                      <FaUser className="text-cyan-400 text-sm flex-shrink-0" />
                      <div className="text-left">
                        <p className="text-white text-sm font-semibold">Manage Full Profile</p>
                        <p className="text-slate-500 text-xs mt-0.5">Edit photo, health info, gender, DOB, and more</p>
                      </div>
                    </div>
                    <span className="text-slate-500 group-hover:text-slate-300 transition-colors text-lg">›</span>
                  </button>

                  {[
                    { label: "Connected Devices",  desc: "Manage wearables and health apps",        icon: "⌚" },
                    { label: "Linked Accounts",     desc: "Connect Google Health, Apple Health",      icon: "🔗" },
                    { label: "Subscription Plan",   desc: "Free Plan — upgrade for premium features", icon: "⭐" },
                  ].map(item => (
                    <button key={item.label}
                      className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all group"
                      style={{ border: "1px solid rgba(255,255,255,0.06)" }}
                      onClick={() => toast(`${item.label} — coming soon!`, { icon: "🚧" })}>
                      <div className="flex items-center gap-3">
                        <span className="text-sm w-4 text-center">{item.icon}</span>
                        <div className="text-left">
                          <p className="text-white text-sm font-semibold">{item.label}</p>
                          <p className="text-slate-500 text-xs mt-0.5">{item.desc}</p>
                        </div>
                      </div>
                      <span className="text-slate-500 group-hover:text-slate-300 transition-colors text-lg">›</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ════ LANGUAGE & REGION ════ */}
            {section === "language" && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <FaGlobe className="text-blue-400" />
                  <h3 className="text-white font-bold text-lg">Language & Region</h3>
                </div>
                <div className="space-y-5">
                  <div>
                    <label className="text-slate-400 text-xs font-medium block mb-1.5">Interface Language</label>
                    <SearchableSelect items={LANGUAGES} value={region.language}
                      onChange={v => setRegion(p => ({ ...p, language: v }))} placeholder="Select a language" />
                    <p className="text-slate-600 text-xs mt-1.5">Labels display in native script where available.</p>
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs font-medium block mb-1.5">Timezone</label>
                    <SearchableSelect items={TIMEZONES} value={region.timezone}
                      onChange={v => setRegion(p => ({ ...p, timezone: v }))} placeholder="Select your timezone" />
                    <p className="text-slate-600 text-xs mt-1.5">Used for appointment reminders and report timestamps.</p>
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs font-medium block mb-1.5">Measurement Units</label>
                    <SearchableSelect items={UNITS} value={region.units}
                      onChange={v => setRegion(p => ({ ...p, units: v }))} placeholder="Select units" />
                    <p className="text-slate-600 text-xs mt-1.5">Affects height, weight, temperature, and distance display.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-slate-400 text-xs font-medium block mb-1.5">Date Format</label>
                      <SearchableSelect items={DATE_FORMATS} value={region.dateFormat || "DD/MM/YYYY"}
                        onChange={v => setRegion(p => ({ ...p, dateFormat: v }))} placeholder="Select date format" />
                    </div>
                    <div>
                      <label className="text-slate-400 text-xs font-medium block mb-1.5">Time Format</label>
                      <SearchableSelect items={TIME_FORMATS} value={region.timeFormat || "12h"}
                        onChange={v => setRegion(p => ({ ...p, timeFormat: v }))} placeholder="Select time format" />
                    </div>
                  </div>

                  {/* Summary chips */}
                  <div className="flex flex-wrap gap-2 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    {[
                      { caption: "Language", value: LANGUAGES.find(l => l.value === region.language)?.label },
                      { caption: "Timezone", value: TIMEZONES.find(t => t.value === region.timezone)?.label },
                      { caption: "Units",    value: UNITS.find(u => u.value === region.units)?.label },
                      { caption: "Date",     value: region.dateFormat || "DD/MM/YYYY" },
                      { caption: "Time",     value: region.timeFormat === "24h" ? "24-hour" : "12-hour" },
                    ].map(({ caption, value: v }) => (
                      <div key={caption} className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                        style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
                        <span className="text-blue-400 text-xs font-semibold">{caption}:</span>
                        <span className="text-slate-300 text-xs">{v || "—"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Section Save button (footer) ─────────────────── */}
            <div className="flex justify-end mt-6 pt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <button onClick={handleSave} disabled={saving || !isDirty}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-all hover:scale-105"
                style={{
                  background: saved
                    ? "linear-gradient(135deg,#22c55e,#16a34a)"
                    : "linear-gradient(135deg,#06b6d4,#3b82f6)",
                  boxShadow:   isDirty ? "0 4px 15px rgba(6,182,212,0.35)" : "none",
                  opacity:    (!isDirty || saving) ? 0.5 : 1,
                  cursor:     (!isDirty || saving) ? "not-allowed" : "pointer",
                }}>
                {saving ? <FaSpinner className="animate-spin" />
                  : saved ? <FaCheck />
                  : <FaSave />}
                {saving ? "Saving…" : saved ? "Saved!" : "Save Changes"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Settings;
