/**
 * Medicine.jsx — Production-ready Medicine Reminder Module
 * Features:
 *  - Full CRUD (Add / Edit / Delete with confirm dialog)
 *  - Enable / Disable reminders
 *  - Mark as Taken / Skipped
 *  - Frequency: Once daily, Twice daily, Thrice daily, Weekly, Monthly, Custom
 *  - Multiple reminder times per day
 *  - Start date & End date
 *  - Search & filter (status, frequency, active/inactive)
 *  - Sort by name, time, or added date
 *  - In-app reminder engine (checks every minute via setInterval)
 *  - Browser Notification API support with permission request
 *  - Toast notifications for every action
 *  - User-specific localStorage persistence (keyed by user email)
 *  - Loading skeleton + empty state
 *  - Fully theme-aware via useUserThemeStyles
 *  - Responsive grid layout
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPills,
  FaPlus,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaTrash,
  FaTimes,
  FaBell,
  FaEdit,
  FaSearch,
  FaFilter,
  FaToggleOn,
  FaToggleOff,
  FaTimesCircle,
  FaSortAmountDown,
  FaCalendarAlt,
  FaInfoCircle,
  FaChevronDown,
  FaChevronUp,
  FaCheck,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import DashboardLayout from "../layouts/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { useUserThemeStyles } from "../context/UserThemeContext";
import toast from "react-hot-toast";

/* ═══════════════════════════════════════════════════════════════════
   CONSTANTS & HELPERS
   ═══════════════════════════════════════════════════════════════════ */
const CARD_COLORS = ["#06b6d4", "#8b5cf6", "#22c55e", "#f97316", "#3b82f6", "#ec4899", "#f59e0b"];
const FREQUENCIES  = ["Once daily", "Twice daily", "Thrice daily", "Weekly", "Monthly", "Custom"];
const FORMS        = ["Tablet", "Capsule", "Syrup", "Injection", "Drops", "Powder", "Patch"];

/* Default times by frequency */
const DEFAULT_TIMES = {
  "Once daily":   ["08:00"],
  "Twice daily":  ["08:00", "20:00"],
  "Thrice daily": ["08:00", "14:00", "20:00"],
  "Weekly":       ["09:00"],
  "Monthly":      ["09:00"],
  "Custom":       ["09:00"],
};

/* Empty form state */
const EMPTY_FORM = {
  name: "", dose: "", form: "Tablet", frequency: "Once daily",
  times: ["08:00"], stock: "", startDate: "", endDate: "",
  notes: "", enabled: true,
};

/* Storage key scoped to user email */
const storageKey = (email) => `mediassist_medicines_${email || "guest"}`;

/* Taken-today key — resets daily */
const takenKey = (email) => `mediassist_med_taken_${email || "guest"}_${todayStr()}`;

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function loadMedicines(email) {
  try {
    const raw = localStorage.getItem(storageKey(email));
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveMedicines(email, data) {
  try { localStorage.setItem(storageKey(email), JSON.stringify(data)); } catch { /**/ }
}

function loadTakenToday(email) {
  try {
    const raw = localStorage.getItem(takenKey(email));
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveTakenToday(email, data) {
  try { localStorage.setItem(takenKey(email), JSON.stringify(data)); } catch { /**/ }
}

/* Format HH:MM to 12-hour display */
function fmt12(t = "") {
  if (!t) return t;
  if (t.includes("AM") || t.includes("PM")) return t; // already formatted
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12  = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

/* Parse HH:MM → minutes since midnight */
function toMinutes(t = "00:00") {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/* Request browser notification permission */
async function requestNotifPerm() {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  const result = await Notification.requestPermission();
  return result === "granted";
}

/* Fire browser notification */
function fireBrowserNotif(title, body) {
  if (Notification.permission !== "granted") return;
  try {
    new Notification(title, {
      body,
      icon: "/favicon.ico",
      tag:  `mediassist-med-${Date.now()}`,
    });
  } catch { /**/ }
}

/* ═══════════════════════════════════════════════════════════════════
   REMINDER ENGINE
   ═══════════════════════════════════════════════════════════════════ */
function useReminderEngine(medicines, takenToday, email) {
  const firedRef = useRef(new Set()); // prevent duplicate fires in the same minute

  useEffect(() => {
    const check = () => {
      const now     = new Date();
      const nowMin  = now.getHours() * 60 + now.getMinutes();
      const today   = todayStr();

      medicines.forEach((med) => {
        if (!med.enabled) return;
        // Check date range
        if (med.startDate && today < med.startDate) return;
        if (med.endDate   && today > med.endDate)   return;

        med.times.forEach((t, idx) => {
          const min = toMinutes(t);
          const key = `${med.id}-${t}-${today}`;
          // Fire if within 1 minute of reminder time and not already fired
          if (Math.abs(nowMin - min) <= 1 && !firedRef.current.has(key) && !takenToday[key]) {
            firedRef.current.add(key);
            // In-app toast
            toast(
              (to) => (
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                    style={{ background: `${med.color}20`, color: med.color }}>
                    <FaPills />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm">⏰ Time to take {med.name}</p>
                    <p className="text-xs opacity-75">{med.dose} · {fmt12(t)}</p>
                  </div>
                  <button onClick={() => toast.dismiss(to.id)} className="opacity-50 hover:opacity-100">
                    <FaTimes className="text-xs" />
                  </button>
                </div>
              ),
              { duration: 8000, id: key }
            );
            // Browser notification
            fireBrowserNotif(`💊 ${med.name}`, `Time to take ${med.dose} (${fmt12(t)})`);
          }
        });
      });
    };

    check(); // run immediately on mount / medicine change
    const interval = setInterval(check, 60_000); // every minute
    return () => clearInterval(interval);
  }, [medicines, takenToday, email]);
}

/* ═══════════════════════════════════════════════════════════════════
   SKELETON LOADER
   ═══════════════════════════════════════════════════════════════════ */
function MedSkeleton({ s }) {
  return (
    <div className="rounded-2xl p-5 animate-pulse"
      style={{ background: s.card, border: `1px solid ${s.border}` }}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl" style={{ background: s.isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)" }} />
        <div className="w-16 h-5 rounded-full" style={{ background: s.isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)" }} />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-3/4 rounded" style={{ background: s.isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)" }} />
        <div className="h-3 w-1/2 rounded" style={{ background: s.isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" }} />
        <div className="h-3 w-2/3 rounded" style={{ background: s.isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" }} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CONFIRM DIALOG
   ═══════════════════════════════════════════════════════════════════ */
function ConfirmDialog({ open, message, onConfirm, onCancel, s }) {
  if (!open) return null;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        className="w-full max-w-sm rounded-2xl p-6"
        style={{ background: s.card, border: `1px solid ${s.border}` }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: "rgba(239,68,68,0.12)" }}>
            <FaExclamationTriangle className="text-red-400" />
          </div>
          <div>
            <p className="font-bold text-sm" style={{ color: s.text }}>Confirm Deletion</p>
            <p className="text-xs mt-0.5" style={{ color: s.subtext }}>{message}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-80"
            style={{ background: s.isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)", color: s.text }}>
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-105"
            style={{ background: "linear-gradient(135deg, #ef4444, #dc2626)", boxShadow: "0 4px 12px rgba(239,68,68,0.3)" }}>
            Delete
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MEDICINE FORM MODAL
   ═══════════════════════════════════════════════════════════════════ */
function MedicineModal({ open, onClose, onSave, editData, allMeds, s }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Populate form when editing
  useEffect(() => {
    if (open) {
      if (editData) {
        setForm({ ...EMPTY_FORM, ...editData });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
    }
  }, [open, editData]);

  const set = (key, val) => {
    setForm(prev => {
      const next = { ...prev, [key]: val };
      // Auto-set default times when frequency changes (only for new medicine)
      if (key === "frequency" && !editData) {
        next.times = [...DEFAULT_TIMES[val]];
      }
      return next;
    });
    setErrors(prev => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim())          e.name = "Medicine name is required";
    if (!form.dose.trim())          e.dose = "Dosage is required";
    if (!form.times.length || form.times.every(t => !t)) e.times = "At least one reminder time is required";
    if (form.stock !== "" && isNaN(parseInt(form.stock))) e.stock = "Stock must be a number";
    if (form.startDate && form.endDate && form.startDate > form.endDate) {
      e.endDate = "End date must be after start date";
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 250)); // simulate async
    const color = editData?.color || CARD_COLORS[allMeds.length % CARD_COLORS.length];
    onSave({
      ...form,
      id:    editData?.id || Date.now(),
      name:  form.name.trim(),
      dose:  form.dose.trim(),
      notes: form.notes.trim(),
      times: form.times.filter(Boolean),
      stock: form.stock !== "" ? parseInt(form.stock) : null,
      color,
    });
    setSaving(false);
    onClose();
  };

  const addTime = () => {
    if (form.times.length >= 6) { toast.error("Maximum 6 times per day"); return; }
    setForm(prev => ({ ...prev, times: [...prev.times, "12:00"] }));
  };

  const removeTime = (idx) => {
    if (form.times.length <= 1) { toast.error("At least one time is required"); return; }
    setForm(prev => ({ ...prev, times: prev.times.filter((_, i) => i !== idx) }));
  };

  const updateTime = (idx, val) => {
    setForm(prev => {
      const t = [...prev.times];
      t[idx] = val;
      return { ...prev, times: t };
    });
  };

  const inputStyle = {
    background:   s.isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
    border:       `1px solid ${s.border}`,
    borderRadius: "0.75rem",
    padding:      "0.65rem 0.9rem",
    fontSize:     "0.875rem",
    color:        s.text,
    outline:      "none",
    width:        "100%",
  };

  if (!open) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity: 0, scale: 0.93, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 24 }} transition={{ duration: 0.22 }}
        className="w-full max-w-lg rounded-2xl flex flex-col"
        style={{ background: s.isDark ? "rgba(9,14,30,0.99)" : "#ffffff", border: `1px solid ${s.border}`, boxShadow: s.shadowLg, maxHeight: "90vh" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{ borderBottom: `1px solid ${s.divider}` }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #8b5cf6, #06b6d4)" }}>
              <FaPills className="text-white text-sm" />
            </div>
            <h3 className="font-bold text-base" style={{ color: s.text }}>
              {editData ? "Edit Medicine" : "Add New Medicine"}
            </h3>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
            style={{ color: s.subtext }}>
            <FaTimes className="text-xs" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">

          {/* Medicine Name */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: s.label }}>
              Medicine Name <span className="text-red-400">*</span>
            </label>
            <input type="text" placeholder="e.g. Vitamin D3" value={form.name}
              onChange={e => set("name", e.target.value)} style={inputStyle}
              onFocus={e => { e.target.style.borderColor = "#8b5cf6"; e.target.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.12)"; }}
              onBlur={e  => { e.target.style.borderColor = s.border;  e.target.style.boxShadow = "none"; }} />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Dosage */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: s.label }}>
              Dosage <span className="text-red-400">*</span>
            </label>
            <input type="text" placeholder="e.g. 500 mg" value={form.dose}
              onChange={e => set("dose", e.target.value)} style={inputStyle}
              onFocus={e => { e.target.style.borderColor = "#8b5cf6"; e.target.style.boxShadow = "0 0 0 3px rgba(139,92,246,0.12)"; }}
              onBlur={e  => { e.target.style.borderColor = s.border;  e.target.style.boxShadow = "none"; }} />
            {errors.dose && <p className="text-red-400 text-xs mt-1">{errors.dose}</p>}
          </div>

          {/* Form & Frequency */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: s.label }}>Medicine Form</label>
              <select value={form.form} onChange={e => set("form", e.target.value)} style={inputStyle}>
                {FORMS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: s.label }}>Frequency</label>
              <select value={form.frequency} onChange={e => set("frequency", e.target.value)} style={inputStyle}>
                {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          {/* Reminder Times */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold" style={{ color: s.label }}>
                Reminder Times <span className="text-red-400">*</span>
              </label>
              <button onClick={addTime}
                className="text-xs font-semibold px-2 py-0.5 rounded-lg transition-all hover:scale-105 flex items-center gap-1"
                style={{ background: "rgba(139,92,246,0.12)", color: "#8b5cf6" }}>
                <FaPlus className="text-xs" /> Add Time
              </button>
            </div>
            <div className="space-y-2">
              {form.times.map((t, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input type="time" value={t}
                    onChange={e => updateTime(idx, e.target.value)}
                    style={{ ...inputStyle, colorScheme: s.isDark ? "dark" : "light" }} />
                  <button onClick={() => removeTime(idx)}
                    className="w-8 h-8 flex-shrink-0 rounded-lg flex items-center justify-center transition-all hover:bg-red-400/10"
                    style={{ color: "#ef4444" }}>
                    <FaTimes className="text-xs" />
                  </button>
                </div>
              ))}
            </div>
            {errors.times && <p className="text-red-400 text-xs mt-1">{errors.times}</p>}
          </div>

          {/* Start & End Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: s.label }}>Start Date</label>
              <input type="date" value={form.startDate}
                onChange={e => set("startDate", e.target.value)}
                style={{ ...inputStyle, colorScheme: s.isDark ? "dark" : "light" }} />
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: s.label }}>End Date</label>
              <input type="date" value={form.endDate}
                onChange={e => set("endDate", e.target.value)}
                style={{ ...inputStyle, colorScheme: s.isDark ? "dark" : "light" }} />
              {errors.endDate && <p className="text-red-400 text-xs mt-1">{errors.endDate}</p>}
            </div>
          </div>

          {/* Stock & Enabled */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: s.label }}>Stock (pills)</label>
              <input type="number" placeholder="e.g. 30" value={form.stock}
                min="0" onChange={e => set("stock", e.target.value)} style={inputStyle}
                onFocus={e => { e.target.style.borderColor = "#8b5cf6"; }}
                onBlur={e  => { e.target.style.borderColor = s.border; }} />
              {errors.stock && <p className="text-red-400 text-xs mt-1">{errors.stock}</p>}
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: s.label }}>Reminder Active</label>
              <button onClick={() => set("enabled", !form.enabled)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all w-full"
                style={{
                  background: form.enabled ? "rgba(34,197,94,0.12)" : (s.isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"),
                  border: `1px solid ${form.enabled ? "rgba(34,197,94,0.25)" : s.border}`,
                  color:  form.enabled ? "#22c55e" : s.subtext,
                }}>
                {form.enabled ? <FaToggleOn className="text-lg" /> : <FaToggleOff className="text-lg" />}
                {form.enabled ? "Enabled" : "Disabled"}
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: s.label }}>Notes / Instructions</label>
            <textarea placeholder="e.g. Take with food, avoid alcohol..." value={form.notes}
              onChange={e => set("notes", e.target.value)} rows={2}
              style={{ ...inputStyle, resize: "none" }}
              onFocus={e => { e.target.style.borderColor = "#8b5cf6"; }}
              onBlur={e  => { e.target.style.borderColor = s.border; }} />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 flex-shrink-0"
          style={{ borderTop: `1px solid ${s.divider}` }}>
          <button onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105"
            style={{ background: s.isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)", color: s.text }}>
            Cancel
          </button>
          <motion.button onClick={handleSave} disabled={saving}
            whileHover={!saving ? { scale: 1.03 } : {}} whileTap={!saving ? { scale: 0.97 } : {}}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", boxShadow: "0 4px 15px rgba(139,92,246,0.3)" }}>
            {saving ? (
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : editData ? <FaCheck /> : <FaPlus />}
            {saving ? "Saving…" : editData ? "Save Changes" : "Add Medicine"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MEDICINE CARD
   ═══════════════════════════════════════════════════════════════════ */
function MedicineCard({ med, takenToday, onMarkTaken, onMarkSkipped, onEdit, onDelete, onToggle, s, idx }) {
  const [expanded, setExpanded] = useState(false);

  /* Compute status for each time slot today */
  const timeStatuses = med.times.map(t => {
    const key = `${med.id}-${t}-${todayStr()}`;
    return { time: t, key, status: takenToday[key] || "upcoming" };
  });

  const takenCount    = timeStatuses.filter(ts => ts.status === "taken").length;
  const skippedCount  = timeStatuses.filter(ts => ts.status === "skipped").length;
  const allDone       = takenCount + skippedCount === timeStatuses.length;
  const isExpired     = med.endDate && todayStr() > med.endDate;
  const notYetStarted = med.startDate && todayStr() < med.startDate;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.06 }}
      whileHover={{ y: -3 }}
      className="rounded-2xl relative overflow-hidden"
      style={{
        background: s.isDark ? "rgba(13,20,40,0.9)" : "#ffffff",
        border: `1px solid ${!med.enabled ? s.border : `${med.color}30`}`,
        boxShadow: s.shadow,
        opacity: !med.enabled ? 0.72 : 1,
      }}>

      {/* Ambient glow */}
      {med.enabled && (
        <div className="absolute top-0 right-0 w-28 h-28 rounded-full blur-3xl pointer-events-none"
          style={{ background: med.color, opacity: 0.08 }} />
      )}

      <div className="relative z-10 p-5">
        {/* Top row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: `${med.color}15`, border: `1px solid ${med.color}25`, color: med.color }}>
              <FaPills />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base truncate" style={{ color: s.text }}>{med.name}</h3>
              <p className="text-xs mt-0.5" style={{ color: s.subtext }}>{med.dose} · {med.form}</p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Low stock badge */}
            {med.stock !== null && med.stock <= 7 && (
              <span className="px-1.5 py-0.5 rounded-full text-xs font-bold hidden sm:flex items-center gap-1"
                style={{ background: "rgba(249,115,22,0.15)", color: "#f97316" }}>
                <FaExclamationTriangle className="text-xs" /> Low
              </span>
            )}
            {/* Enable toggle */}
            <button onClick={() => onToggle(med.id)} title={med.enabled ? "Disable reminder" : "Enable reminder"}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
              style={{ background: med.enabled ? "rgba(34,197,94,0.12)" : (s.isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"),
                       color: med.enabled ? "#22c55e" : s.muted }}>
              {med.enabled ? <FaToggleOn /> : <FaToggleOff />}
            </button>
            {/* Edit */}
            <button onClick={() => onEdit(med)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
              style={{ background: "rgba(6,182,212,0.1)", color: "#06b6d4" }}>
              <FaEdit className="text-xs" />
            </button>
            {/* Delete */}
            <button onClick={() => onDelete(med.id)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
              style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>
              <FaTrash className="text-xs" />
            </button>
          </div>
        </div>

        {/* Frequency & dates */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
            style={{ background: `${med.color}12`, color: med.color }}>
            <FaClock className="text-xs" /> {med.frequency}
          </span>
          {med.startDate && (
            <span className="flex items-center gap-1 text-xs" style={{ color: s.muted }}>
              <FaCalendarAlt className="text-xs" />
              {med.startDate}{med.endDate ? ` → ${med.endDate}` : ""}
            </span>
          )}
          {isExpired && (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold"
              style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444" }}>
              Expired
            </span>
          )}
          {notYetStarted && (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold"
              style={{ background: "rgba(249,115,22,0.12)", color: "#f97316" }}>
              Starts {med.startDate}
            </span>
          )}
        </div>

        {/* Time slots */}
        <div className="space-y-2">
          {timeStatuses.map(({ time, key, status }) => (
            <div key={key} className="flex items-center justify-between gap-2 py-1.5 px-3 rounded-xl"
              style={{ background: s.isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)" }}>
              <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: s.subtext }}>
                <FaClock className="text-xs" style={{ color: med.color }} />
                {fmt12(time)}
              </span>
              <div className="flex items-center gap-1.5">
                {status === "taken" ? (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold"
                    style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.2)" }}>
                    <FaCheckCircle className="text-xs" /> Taken
                  </span>
                ) : status === "skipped" ? (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold"
                    style={{ background: "rgba(100,116,139,0.12)", color: "#94a3b8", border: "1px solid rgba(100,116,139,0.2)" }}>
                    <FaTimesCircle className="text-xs" /> Skipped
                  </span>
                ) : (
                  med.enabled && !isExpired && !notYetStarted && (
                    <>
                      <button onClick={() => onMarkTaken(med.id, time)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                        style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.2)" }}>
                        <FaCheck className="text-xs" /> Take
                      </button>
                      <button onClick={() => onMarkSkipped(med.id, time)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                        style={{ background: "rgba(100,116,139,0.08)", color: "#64748b", border: `1px solid ${s.border}` }}>
                        <FaTimesCircle className="text-xs" /> Skip
                      </button>
                    </>
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom row: stock + expand */}
        <div className="flex items-center justify-between mt-3 pt-3"
          style={{ borderTop: `1px solid ${med.color}12` }}>
          <div className="flex items-center gap-1.5">
            {med.stock !== null ? (
              <>
                <FaPills className="text-xs" style={{ color: med.color }} />
                <span className="text-xs font-semibold" style={{ color: med.stock <= 7 ? "#f97316" : s.text }}>
                  {med.stock} pill{med.stock !== 1 ? "s" : ""} left
                </span>
              </>
            ) : (
              <span className="text-xs" style={{ color: s.muted }}>No stock tracked</span>
            )}
          </div>
          {(med.notes || allDone) && (
            <button onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs transition-all"
              style={{ color: s.muted }}>
              {expanded ? <FaChevronUp className="text-xs" /> : <FaChevronDown className="text-xs" />}
              {expanded ? "Less" : "More"}
            </button>
          )}
        </div>

        {/* Expanded notes */}
        <AnimatePresence>
          {expanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
              className="overflow-hidden">
              <div className="pt-3">
                {med.notes && (
                  <div className="flex items-start gap-2 p-3 rounded-xl"
                    style={{ background: s.isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)" }}>
                    <FaInfoCircle className="text-xs mt-0.5 flex-shrink-0" style={{ color: med.color }} />
                    <p className="text-xs italic" style={{ color: s.subtext }}>{med.notes}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════════════ */
function Medicine() {
  const { user } = useAuth();
  const s        = useUserThemeStyles();
  const email    = user?.email || "guest";

  const [medicines,   setMedicines]   = useState([]);
  const [takenToday,  setTakenToday]  = useState({});
  const [loading,     setLoading]     = useState(true);
  const [showModal,   setShowModal]   = useState(false);
  const [editTarget,  setEditTarget]  = useState(null);
  const [deleteId,    setDeleteId]    = useState(null);
  const [search,      setSearch]      = useState("");
  const [filterFreq,  setFilterFreq]  = useState("all");
  const [filterStatus,setFilterStatus]= useState("all"); // all | active | disabled
  const [sortBy,      setSortBy]      = useState("name"); // name | time | added
  const [notifAsked,  setNotifAsked]  = useState(false);

  /* ── Load on mount ── */
  useEffect(() => {
    const t = setTimeout(() => {
      setMedicines(loadMedicines(email));
      setTakenToday(loadTakenToday(email));
      setLoading(false);
    }, 350);
    return () => clearTimeout(t);
  }, [email]);

  /* ── Persist medicines ── */
  useEffect(() => { if (!loading) saveMedicines(email, medicines); }, [medicines, email, loading]);

  /* ── Persist takenToday ── */
  useEffect(() => { if (!loading) saveTakenToday(email, takenToday); }, [takenToday, email, loading]);

  /* ── Request notification permission once ── */
  useEffect(() => {
    if (!notifAsked && !loading && medicines.some(m => m.enabled)) {
      setNotifAsked(true);
      requestNotifPerm();
    }
  }, [loading, medicines, notifAsked]);

  /* ── Reminder engine ── */
  useReminderEngine(medicines, takenToday, email);

  /* ── CRUD handlers ── */
  const handleSave = useCallback((medData) => {
    setMedicines(prev => {
      const exists = prev.find(m => m.id === medData.id);
      if (exists) {
        toast.success(`✅ ${medData.name} updated!`);
        return prev.map(m => m.id === medData.id ? medData : m);
      }
      toast.success(`💊 ${medData.name} added to schedule!`);
      return [...prev, medData];
    });
    setEditTarget(null);
  }, []);

  const handleDelete = useCallback((id) => {
    const med = medicines.find(m => m.id === id);
    setMedicines(prev => prev.filter(m => m.id !== id));
    setDeleteId(null);
    toast.success(`🗑 ${med?.name || "Medicine"} removed`);
  }, [medicines]);

  const handleToggle = useCallback((id) => {
    setMedicines(prev => prev.map(m => {
      if (m.id !== id) return m;
      const next = { ...m, enabled: !m.enabled };
      toast(next.enabled ? `🔔 ${m.name} reminders enabled` : `🔕 ${m.name} reminders disabled`);
      return next;
    }));
  }, []);

  const handleMarkTaken = useCallback((medId, time) => {
    const key = `${medId}-${time}-${todayStr()}`;
    setTakenToday(prev => ({ ...prev, [key]: "taken" }));
    // Reduce stock by 1
    setMedicines(prev => prev.map(m => {
      if (m.id !== medId) return m;
      const nextStock = m.stock !== null ? Math.max(0, m.stock - 1) : null;
      if (nextStock !== null && nextStock <= 5) {
        toast(`⚠️ Low stock: ${m.name} — only ${nextStock} left`, { icon: "💊" });
      }
      return { ...m, stock: nextStock };
    }));
    toast.success(`✅ Marked as taken at ${fmt12(time)}`);
  }, []);

  const handleMarkSkipped = useCallback((medId, time) => {
    const key = `${medId}-${time}-${todayStr()}`;
    setTakenToday(prev => ({ ...prev, [key]: "skipped" }));
    toast(`⏭ Skipped ${fmt12(time)} dose`, { icon: "💊" });
  }, []);

  const openEdit = useCallback((med) => {
    setEditTarget(med);
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setEditTarget(null);
  }, []);

  /* ── Stats ── */
  const today       = todayStr();
  const totalSlots  = medicines.filter(m => m.enabled && (!m.startDate || today >= m.startDate) && (!m.endDate || today <= m.endDate))
                               .reduce((a, m) => a + m.times.length, 0);
  const takenSlots  = Object.values(takenToday).filter(v => v === "taken").length;
  const skippedSlots= Object.values(takenToday).filter(v => v === "skipped").length;
  const lowStockCount = medicines.filter(m => m.stock !== null && m.stock <= 7).length;
  const pct = totalSlots > 0 ? Math.round((takenSlots / totalSlots) * 100) : 0;

  /* ── Filter & Sort ── */
  const filtered = medicines
    .filter(m => {
      const q = search.toLowerCase();
      if (q && !m.name.toLowerCase().includes(q) && !m.dose.toLowerCase().includes(q) && !m.notes.toLowerCase().includes(q)) return false;
      if (filterFreq   !== "all" && m.frequency   !== filterFreq)   return false;
      if (filterStatus === "active"   && !m.enabled) return false;
      if (filterStatus === "disabled" &&  m.enabled) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "name")  return a.name.localeCompare(b.name);
      if (sortBy === "time")  return toMinutes(a.times[0]) - toMinutes(b.times[0]);
      if (sortBy === "added") return b.id - a.id; // newest first
      return 0;
    });

  /* ═══════════════════════════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════════════════════════ */
  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto">

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl"
              style={{ background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", boxShadow: "0 6px 20px rgba(139,92,246,0.4)" }}>
              <FaPills className="text-white" />
            </div>
            <div>
              <h1 className="font-black text-2xl" style={{ color: s.text }}>Medicine Reminder</h1>
              <p className="text-sm" style={{ color: s.subtext }}>
                Track and manage your medication schedule
              </p>
            </div>
          </div>
          <motion.button onClick={() => { setEditTarget(null); setShowModal(true); }}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
            style={{ background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", boxShadow: "0 4px 15px rgba(139,92,246,0.35)" }}>
            <FaPlus /> Add Medicine
          </motion.button>
        </motion.div>

        {/* ── Progress Card ── */}
        {!loading && medicines.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="rounded-2xl p-5"
            style={{ background: s.isDark ? "rgba(13,20,40,0.88)" : "#ffffff", border: `1px solid rgba(139,92,246,0.2)`, boxShadow: s.shadow }}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold" style={{ color: s.text }}>Today's Progress</h3>
                <p className="text-sm mt-0.5" style={{ color: s.subtext }}>
                  {takenSlots} taken · {skippedSlots} skipped · {totalSlots - takenSlots - skippedSlots} remaining
                </p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-black" style={{ color: "#8b5cf6" }}>{pct}%</span>
                <p className="text-xs" style={{ color: s.muted }}>completed</p>
              </div>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background: s.isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)" }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg, #8b5cf6, #06b6d4)" }} />
            </div>
          </motion.div>
        )}

        {/* ── Stat Cards ── */}
        {!loading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Total Medicines", value: medicines.length, color: "#06b6d4",  icon: <FaPills /> },
              { label: "Taken Today",     value: takenSlots,        color: "#22c55e",  icon: <FaCheckCircle /> },
              { label: "Skipped Today",   value: skippedSlots,      color: "#64748b",  icon: <FaTimesCircle /> },
              { label: "Low Stock",       value: lowStockCount,     color: "#f97316",  icon: <FaExclamationTriangle /> },
            ].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }} className="rounded-2xl p-4 text-center"
                style={{ background: s.isDark ? "rgba(13,20,40,0.88)" : "#ffffff", border: `1px solid ${stat.color}20`, boxShadow: s.shadow }}>
                <p className="text-3xl font-black mb-0.5" style={{ color: stat.color }}>{stat.value}</p>
                <p className="text-xs" style={{ color: s.subtext }}>{stat.label}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* ── Search & Filters ── */}
        {!loading && medicines.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none" style={{ color: s.muted }} />
              <input type="text" placeholder="Search medicines…" value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full py-2.5 pr-3 rounded-xl text-sm"
                style={{ paddingLeft: "2.25rem", background: s.input, border: `1px solid ${s.border}`, color: s.text, outline: "none" }}
                onFocus={e => e.target.style.borderColor = "#8b5cf6"}
                onBlur={e  => e.target.style.borderColor = s.border} />
              {search && (
                <button onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: s.muted }}>
                  <FaTimes />
                </button>
              )}
            </div>

            {/* Frequency filter */}
            <select value={filterFreq} onChange={e => setFilterFreq(e.target.value)}
              className="py-2.5 px-3 rounded-xl text-sm"
              style={{ background: s.input, border: `1px solid ${s.border}`, color: s.text, outline: "none", colorScheme: s.isDark ? "dark" : "light" }}>
              <option value="all">All Frequencies</option>
              {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
            </select>

            {/* Status filter */}
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="py-2.5 px-3 rounded-xl text-sm"
              style={{ background: s.input, border: `1px solid ${s.border}`, color: s.text, outline: "none", colorScheme: s.isDark ? "dark" : "light" }}>
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="disabled">Disabled Only</option>
            </select>

            {/* Sort */}
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              className="py-2.5 px-3 rounded-xl text-sm"
              style={{ background: s.input, border: `1px solid ${s.border}`, color: s.text, outline: "none", colorScheme: s.isDark ? "dark" : "light" }}>
              <option value="name">Sort: Name</option>
              <option value="time">Sort: Time</option>
              <option value="added">Sort: Newest</option>
            </select>

            {(search || filterFreq !== "all" || filterStatus !== "all") && (
              <button onClick={() => { setSearch(""); setFilterFreq("all"); setFilterStatus("all"); }}
                className="px-3 py-2.5 rounded-xl text-xs font-semibold transition-all hover:scale-105"
                style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
                <FaTimes /> Clear
              </button>
            )}
          </motion.div>
        )}

        {/* ── Medicine Grid ── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => <MedSkeleton key={i} s={s} />)}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 rounded-2xl"
            style={{ background: s.isDark ? "rgba(13,20,40,0.6)" : "#ffffff", border: `2px dashed ${s.border}` }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-3xl"
              style={{ background: "rgba(139,92,246,0.1)" }}>
              {search || filterFreq !== "all" ? "🔍" : "💊"}
            </div>
            <h3 className="font-bold text-lg mb-2" style={{ color: s.text }}>
              {search || filterFreq !== "all" ? "No medicines match your filters" : "No medicines yet"}
            </h3>
            <p className="text-sm mb-6" style={{ color: s.subtext }}>
              {search || filterFreq !== "all"
                ? "Try adjusting your search or filters"
                : "Add your first medicine reminder to get started"}
            </p>
            {!search && filterFreq === "all" && (
              <motion.button onClick={() => { setEditTarget(null); setShowModal(true); }}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", boxShadow: "0 4px 15px rgba(139,92,246,0.3)" }}>
                <FaPlus /> Add First Medicine
              </motion.button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            <AnimatePresence>
              {filtered.map((med, i) => (
                <MedicineCard key={med.id} med={med} idx={i}
                  takenToday={takenToday} s={s}
                  onMarkTaken={handleMarkTaken}
                  onMarkSkipped={handleMarkSkipped}
                  onEdit={openEdit}
                  onDelete={(id) => setDeleteId(id)}
                  onToggle={handleToggle} />
              ))}
            </AnimatePresence>

            {/* Add card */}
            <motion.button
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: filtered.length * 0.06 }}
              whileHover={{ y: -3, scale: 1.02 }}
              onClick={() => { setEditTarget(null); setShowModal(true); }}
              className="rounded-2xl p-5 flex flex-col items-center justify-center gap-3 min-h-[180px] transition-all"
              style={{ background: "transparent", border: `2px dashed rgba(139,92,246,0.3)` }}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(139,92,246,0.1)", color: "#8b5cf6" }}>
                <FaPlus />
              </div>
              <p className="text-sm font-medium" style={{ color: s.subtext }}>Add New Medicine</p>
            </motion.button>
          </div>
        )}

        {/* Results count */}
        {!loading && medicines.length > 0 && (
          <p className="text-xs text-center" style={{ color: s.muted }}>
            Showing {filtered.length} of {medicines.length} medicine{medicines.length !== 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* ── Medicine Form Modal ── */}
      <AnimatePresence>
        {showModal && (
          <MedicineModal open={showModal} onClose={closeModal} onSave={handleSave}
            editData={editTarget} allMeds={medicines} s={s} />
        )}
      </AnimatePresence>

      {/* ── Confirm Delete Dialog ── */}
      <AnimatePresence>
        {deleteId && (
          <ConfirmDialog open={!!deleteId} s={s}
            message={`Remove ${medicines.find(m => m.id === deleteId)?.name || "this medicine"} from your schedule?`}
            onConfirm={() => handleDelete(deleteId)}
            onCancel={() => setDeleteId(null)} />
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}

export default Medicine;
