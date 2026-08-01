import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaEdit,
  FaSave,
  FaTimes,
  FaCheckCircle,
  FaHeartbeat,
  FaShieldAlt,
  FaWeight,
  FaAllergies,
  FaNotesMedical,
  FaPhoneAlt,
  FaPills,
  FaTint,
  FaRuler,
} from "react-icons/fa";
import { MdCalculate } from "react-icons/md";
import { HiSparkles } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../layouts/DashboardLayout";
import Input from "../components/Input";
import toast from "react-hot-toast";
import {
  buildFormState,
  formToProfileData,
  getHealthDisplayItems,
  getUserProfile,
  saveUserProfile,
} from "../utils/profileStorage";

/* ── constants ─────────────────────────────── */
const BLOOD_GROUPS = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];

const statsData = [
  { label: "Health Score", value: "94%", color: "#06b6d4" },
  { label: "AI Diagnoses", value: "12",  color: "#8b5cf6" },
  { label: "Medicines",    value: "3",   color: "#22c55e" },
  { label: "Day Streak",   value: "21",  color: "#f97316" },
];

/* ── BMI helper ────────────────────────────── */
function calcBmi(heightCm, weightKg) {
  const h = parseFloat(heightCm);
  const w = parseFloat(weightKg);
  if (!h || !w || h <= 0 || w <= 0) return "";
  return (w / Math.pow(h / 100, 2)).toFixed(1);
}

/* ── shared inline style helpers ──────────── */
const fieldStyle = (active = true) => ({
  width: "100%",
  background: active ? "rgba(15,23,42,0.9)" : "rgba(255,255,255,0.03)",
  border: active ? "1px solid rgba(6,182,212,0.35)" : "1px solid rgba(255,255,255,0.06)",
  borderRadius: "0.75rem",
  padding: "0.65rem 0.9rem",
  fontSize: "0.875rem",
  color: "#f1f5f9",
  outline: "none",
  transition: "border-color 0.18s ease",
  colorScheme: "dark",
});

const focusBorder  = (e) => { e.target.style.borderColor = "#06b6d4"; };
const blurBorder   = (e) => { e.target.style.borderColor = "rgba(6,182,212,0.35)"; };

/* ──────────────────────────────────────────────────────────────
   HealthField — MODULE-LEVEL label+error wrapper.

   ⚠️  MUST stay outside HealthEditModal.
   If defined inside, React creates a new function reference on
   every render, treats it as a different component type, and
   unmounts + remounts every child input — causing the input to
   lose focus after each keystroke (the "1-character" bug).
────────────────────────────────────────────────────────────── */
function HealthField({ label, icon, error, children }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-slate-400 text-xs font-medium mb-1.5">
        <span className="text-slate-500 text-xs">{icon}</span>
        {label}
      </label>
      {children}
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   HealthEditModal
────────────────────────────────────────────────────────────── */
function HealthEditModal({ savedProfile, onSave, onClose }) {
  const [hf, setHf] = useState({
    bloodType:        savedProfile?.bloodType        || "",
    height:           savedProfile?.height           || "",
    weight:           savedProfile?.weight           || "",
    bmi:              savedProfile?.bmi              || "",
    allergies:        savedProfile?.allergies        || "",
    conditions:       savedProfile?.conditions       || "",
    medicines:        savedProfile?.medicines        || "",
    emergencyContact: savedProfile?.emergencyContact || "",
  });
  const [errors, setErrors] = useState({});

  /* Auto-compute BMI whenever height or weight changes */
  useEffect(() => {
    const computed = calcBmi(hf.height, hf.weight);
    setHf((prev) => ({ ...prev, bmi: computed }));
  }, [hf.height, hf.weight]);

  /*
   * IMPORTANT: capture e.target.value BEFORE the functional updater.
   * In React 18 concurrent mode, the updater may run asynchronously;
   * capturing the value synchronously prevents stale-event issues.
   */
  const set = (key) => (e) => {
    const val = e.target.value;
    setHf((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (hf.height && (isNaN(hf.height) || +hf.height <= 0 || +hf.height > 300))
      errs.height = "Enter a valid height (1–300 cm)";
    if (hf.weight && (isNaN(hf.weight) || +hf.weight <= 0 || +hf.weight > 500))
      errs.weight = "Enter a valid weight (1–500 kg)";
    if (hf.emergencyContact && !/^[+\d\s\-()]{7,15}$/.test(hf.emergencyContact.trim()))
      errs.emergencyContact = "Enter a valid phone number";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({
      bloodType:        hf.bloodType.trim(),
      height:           hf.height.trim(),
      weight:           hf.weight.trim(),
      bmi:              hf.bmi,
      allergies:        hf.allergies.trim(),
      conditions:       hf.conditions.trim(),
      medicines:        hf.medicines.trim(),
      emergencyContact: hf.emergencyContact.trim(),
    });
  };

  /* Close on Escape */
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);


  return (
    /* Backdrop */
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 24 }}
        animate={{ opacity: 1, scale: 1,    y: 0  }}
        exit={{   opacity: 0, scale: 0.93, y: 24  }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="w-full max-w-lg rounded-2xl overflow-hidden flex flex-col"
        style={{
          background: "rgba(9,14,30,0.97)",
          border: "1px solid rgba(6,182,212,0.25)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(6,182,212,0.08)",
          maxHeight: "92vh",
        }}
      >
        {/* ── Header ── */}
        <div
          className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-sm"
              style={{ background: "linear-gradient(135deg, #22c55e, #06b6d4)", boxShadow: "0 4px 12px rgba(34,197,94,0.35)" }}
            >
              <FaHeartbeat className="text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-base leading-none">Health Information</h3>
              <p className="text-slate-500 text-xs mt-0.5">Update your health details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 transition-all"
          >
            <FaTimes />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">

          {/* Row 1: Blood Group */}
          <HealthField label="Blood Group" icon={<FaTint />}>
            <div className="grid grid-cols-4 gap-2">
              {BLOOD_GROUPS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setHf((p) => ({ ...p, bloodType: g }))}
                  className="py-2 rounded-xl text-sm font-bold transition-all duration-150"
                  style={{
                    background: hf.bloodType === g
                      ? "linear-gradient(135deg, #ef4444, #dc2626)"
                      : "rgba(255,255,255,0.05)",
                    color:  hf.bloodType === g ? "#fff"     : "#94a3b8",
                    border: hf.bloodType === g ? "none"     : "1px solid rgba(255,255,255,0.08)",
                    boxShadow: hf.bloodType === g ? "0 4px 12px rgba(239,68,68,0.35)" : "none",
                    transform: hf.bloodType === g ? "scale(1.04)" : "scale(1)",
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
          </HealthField>

          {/* Row 2: Height + Weight */}
          <div className="grid grid-cols-2 gap-4">
            <HealthField label="Height (cm)" icon={<FaRuler />} error={errors.height}>
              <input
                type="number"
                value={hf.height}
                onChange={set("height")}
                placeholder="e.g. 175"
                min="30" max="300"
                style={fieldStyle()}
                onFocus={focusBorder}
                onBlur={blurBorder}
              />
            </HealthField>
            <HealthField label="Weight (kg)" icon={<FaWeight />} error={errors.weight}>
              <input
                type="number"
                value={hf.weight}
                onChange={set("weight")}
                placeholder="e.g. 70"
                min="1" max="500"
                style={fieldStyle()}
                onFocus={focusBorder}
                onBlur={blurBorder}
              />
            </HealthField>
          </div>

          {/* Row 3: BMI (read-only, auto-calculated) */}
          <HealthField label="BMI (auto-calculated)" icon={<MdCalculate />}>
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-2.5"
              style={{
                background: "rgba(6,182,212,0.07)",
                border: "1px solid rgba(6,182,212,0.2)",
              }}
            >
              <span
                className="text-2xl font-black"
                style={{ color: hf.bmi ? "#06b6d4" : "#475569" }}
              >
                {hf.bmi || "—"}
              </span>
              {hf.bmi && (
                <span className="text-xs text-slate-500">
                  {+hf.bmi < 18.5 ? "Underweight" :
                   +hf.bmi < 25   ? "Normal weight" :
                   +hf.bmi < 30   ? "Overweight"    : "Obese"}
                </span>
              )}
              {!hf.bmi && (
                <span className="text-slate-600 text-xs">Enter height &amp; weight to calculate</span>
              )}
            </div>
          </HealthField>

          {/* Row 4: Allergies */}
          <HealthField label="Allergies" icon={<FaAllergies />}>
            <input
              type="text"
              value={hf.allergies}
              onChange={set("allergies")}
              placeholder="e.g. Peanuts, Dust, Pollen"
              style={fieldStyle()}
              onFocus={focusBorder}
              onBlur={blurBorder}
            />
          </HealthField>

          {/* Row 5: Medical Conditions */}
          <HealthField label="Medical Conditions" icon={<FaNotesMedical />}>
            <textarea
              value={hf.conditions}
              onChange={set("conditions")}
              placeholder="e.g. Type 2 Diabetes, Hypertension"
              rows={2}
              style={{ ...fieldStyle(), resize: "none" }}
              onFocus={focusBorder}
              onBlur={blurBorder}
            />
          </HealthField>

          {/* Row 6: Current Medicines */}
          <HealthField label="Current Medicines" icon={<FaPills />}>
            <textarea
              value={hf.medicines}
              onChange={set("medicines")}
              placeholder="e.g. Metformin 500mg, Vitamin D3"
              rows={2}
              style={{ ...fieldStyle(), resize: "none" }}
              onFocus={focusBorder}
              onBlur={blurBorder}
            />
          </HealthField>

          {/* Row 7: Emergency Contact */}
          <HealthField label="Emergency Contact" icon={<FaPhoneAlt />} error={errors.emergencyContact}>
            <input
              type="tel"
              value={hf.emergencyContact}
              onChange={set("emergencyContact")}
              placeholder="e.g. +91 98765 43210"
              maxLength={15}
              style={fieldStyle()}
              onFocus={focusBorder}
              onBlur={blurBorder}
            />
          </HealthField>
        </div>

        {/* ── Footer ── */}
        <div
          className="flex items-center justify-end gap-3 px-6 py-4 flex-shrink-0"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-all"
            style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-105"
            style={{
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              boxShadow: "0 4px 15px rgba(34,197,94,0.35)",
            }}
          >
            <FaSave /> Save Health Info
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ──────────────────────────────────────────────────────────────
   Profile page
────────────────────────────────────────────────────────────── */
function Profile() {
  const { user, updateUser } = useAuth();
  const [avatarSrc, setAvatarSrc] = useState(user?.profile?.avatar || user?.avatar || null);
  const avatarInputRef = useRef(null);

  /* Handle avatar file selection */
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be under 2 MB"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target.result;
      setAvatarSrc(base64);
      // Persist to profile and sync AuthContext so Navbar updates immediately
      if (user?.email) {
        const existing = getUserProfile(user.email);
        saveUserProfile(user.email, { ...existing, avatar: base64 });
      }
      updateUser({ avatar: base64 });
      toast.success("Profile picture updated!");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarSrc(null);
    if (user?.email) {
      const existing = getUserProfile(user.email);
      saveUserProfile(user.email, { ...existing, avatar: null });
    }
    updateUser({ avatar: null });
    toast.success("Profile picture removed");
  };

  /* ── Personal-info editing state ── */
  const [editing,       setEditing]       = useState(false);
  const [savedProfile,  setSavedProfile]  = useState(() => getUserProfile(user?.email));
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    buildFormState(user, getUserProfile(user?.email))
  );
  const [form, setForm] = useState(() =>
    buildFormState(user, getUserProfile(user?.email))
  );

  /* ── Health modal state ── */
  const [showHealthModal, setShowHealthModal] = useState(false);

  const reloadFromStorage = useCallback(() => {
    if (!user?.email) return;
    const profile = getUserProfile(user.email);
    const next    = buildFormState(user, profile);
    setSavedProfile(profile);
    setForm(next);
    setSavedSnapshot(next);
  }, [user]);

  useEffect(() => {
    if (editing) return;
    reloadFromStorage();
  }, [user?.email, user?.name, editing, reloadFromStorage]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  /* Save personal info — with validation */
  const handleSave = () => {
    if (!user?.email) return;
    if (!form.name?.trim()) { toast.error("Name is required"); return; }
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) { toast.error("Invalid email address"); return; }
    if (form.phone && !/^[\d\s+()\-]{7,15}$/.test(form.phone)) { toast.error("Invalid phone number"); return; }
    const profileData = { ...savedProfile, ...formToProfileData(form) };
    saveUserProfile(user.email, profileData);
    setSavedProfile(profileData);
    const nextForm = buildFormState({ ...user, name: form.name, email: form.email }, profileData);
    setForm(nextForm);
    setSavedSnapshot(nextForm);
    updateUser({ name: form.name, email: form.email, profile: profileData });
    setEditing(false);
    toast.success("Profile updated successfully!");
  };

  const handleCancel = () => {
    setForm(savedSnapshot);
    setEditing(false);
  };

  /* Save health info (called by modal) */
  const handleHealthSave = (healthData) => {
    if (!user?.email) return;
    const profileData = { ...savedProfile, ...healthData };
    saveUserProfile(user.email, profileData);
    setSavedProfile(profileData);
    setShowHealthModal(false);
    toast.success("Health information saved!");
  };

  const healthInfo     = getHealthDisplayItems(savedProfile);
  const displayInitial = form.name?.trim()?.charAt(0)?.toUpperCase() || "?";

  /* ── Real stats from localStorage ── */
  const statsData = (() => {
    try {
      const meds    = JSON.parse(localStorage.getItem("mediassist_medicines")       || "[]");
      const appts   = JSON.parse(localStorage.getItem("mediassist_appointments")    || "[]");
      const history = JSON.parse(localStorage.getItem("mediassist_symptom_history") || "[]");
      const taken   = meds.filter(m => m.status === "taken").length;
      const score   = meds.length > 0 ? Math.round(70 + (taken / meds.length) * 20 + Math.min(appts.filter(a => a.status === "upcoming").length, 3) * 3) : 70;
      // Streak: days since last symptom check (simple approximation)
      const lastEntry  = history[0];
      const streakDays = lastEntry ? Math.max(1, Math.round((Date.now() - new Date(lastEntry.id)) / 86400000)) : 0;
      return [
        { label: "Health Score", value: `${Math.min(score, 99)}%`, color: "#06b6d4" },
        { label: "AI Sessions",  value: `${history.length}`,       color: "#8b5cf6" },
        { label: "Medicines",    value: `${meds.length}`,          color: "#22c55e" },
        { label: "Day Streak",   value: `${streakDays}`,           color: "#f97316" },
      ];
    } catch {
      return [
        { label: "Health Score", value: "—", color: "#06b6d4" },
        { label: "AI Sessions",  value: "—", color: "#8b5cf6" },
        { label: "Medicines",    value: "—", color: "#22c55e" },
        { label: "Day Streak",   value: "—", color: "#f97316" },
      ];
    }
  })();

  const inputFields = [
    { name: "name",     label: "Full Name",      icon: <FaUser />,        type: "text",   placeholder: "Enter your full name"      },
    { name: "email",    label: "Email Address",   icon: <FaEnvelope />,    type: "email",  placeholder: "Enter your email address"  },
    { name: "phone",    label: "Phone Number",    icon: <FaPhone />,       type: "tel",    placeholder: "Enter your phone number"   },
    { name: "gender",   label: "Gender",          icon: <FaUser />,        type: "select", options: ["","Male","Female","Non-binary","Prefer not to say"] },
    { name: "dob",      label: "Date of Birth",   icon: <FaCalendarAlt />, type: "date",   placeholder: ""                          },
    { name: "location", label: "Location",        icon: <FaMapMarkerAlt />,type: "text",   placeholder: "Enter your location"       },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl">

        {/* ── Page header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between flex-wrap gap-4"
        >
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl"
              style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)", boxShadow: "0 6px 20px rgba(6,182,212,0.4)" }}
            >
              <FaUser className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-black text-2xl">My Profile</h1>
              <p className="text-slate-400 text-sm">Manage your health profile and preferences</p>
            </div>
          </div>

          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-105"
              style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 4px 15px rgba(6,182,212,0.3)" }}
            >
              <FaEdit /> Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:scale-105 transition-all"
                style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)" }}
              >
                <FaSave /> Save Changes
              </button>
              <button
                onClick={handleCancel}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
              >
                <FaTimes /> Cancel
              </button>
            </div>
          )}
        </motion.div>

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ═══ LEFT COLUMN ═══ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-5"
          >
            {/* Avatar card */}
            <div className="rounded-2xl p-6 text-center" style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(6,182,212,0.15)" }}>
              {/* Avatar circle */}
              <div className="relative w-24 h-24 mx-auto mb-4 group">
                <div className="w-24 h-24 rounded-3xl flex items-center justify-center font-black text-4xl text-white overflow-hidden"
                  style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)", boxShadow: "0 10px 30px rgba(6,182,212,0.4)" }}>
                  {avatarSrc
                    ? <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover"/>
                    : displayInitial}
                </div>
                {/* Upload overlay */}
                <button onClick={() => avatarInputRef.current?.click()}
                  className="absolute inset-0 rounded-3xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background:"rgba(0,0,0,0.6)" }} title="Change photo">
                  <FaEdit className="text-white text-lg"/>
                </button>
                <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange}/>
              </div>
              <h3 className="text-white font-black text-xl">{form.name || "—"}</h3>
              <p className="text-slate-400 text-sm mt-1">{form.email || "—"}</p>
              {/* Avatar action buttons */}
              <div className="flex justify-center gap-2 mt-3">
                <button onClick={() => avatarInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:scale-105"
                  style={{ background:"linear-gradient(135deg,#06b6d4,#3b82f6)" }}>Upload Photo</button>
                {avatarSrc && <button onClick={handleRemoveAvatar}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all">Remove</button>}
              </div>
              <div className="flex items-center justify-center gap-2 mt-3">
                <FaCheckCircle className="text-green-400 text-sm" />
                <span className="text-green-400 text-sm font-semibold">Active Member</span>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-5">
                {statsData.map((s) => (
                  <div key={s.label} className="p-3 rounded-xl" style={{ background: `${s.color}10`, border: `1px solid ${s.color}20` }}>
                    <p className="font-black text-xl" style={{ color: s.color }}>{s.value}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Health Information card ── */}
            <div
              className="rounded-2xl p-5"
              style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(34,197,94,0.15)" }}
            >
              {/* Card header with Edit button */}
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-white font-bold flex items-center gap-2">
                  <FaHeartbeat className="text-green-400" /> Health Information
                </h4>
                <motion.button
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowHealthModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: "rgba(34,197,94,0.12)",
                    border: "1px solid rgba(34,197,94,0.25)",
                    color: "#22c55e",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(34,197,94,0.22)";
                    e.currentTarget.style.boxShadow  = "0 4px 12px rgba(34,197,94,0.25)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(34,197,94,0.12)";
                    e.currentTarget.style.boxShadow  = "none";
                  }}
                  aria-label="Edit Health Information"
                >
                  <FaEdit className="text-xs" /> Edit
                </motion.button>
              </div>

              {/* Health rows */}
              <div className="space-y-2.5">
                {healthInfo.map((h) => (
                  <div key={h.label} className="flex items-start justify-between gap-3">
                    <span className="text-slate-500 text-xs flex-shrink-0">{h.label}</span>
                    <span
                      className="text-xs font-semibold text-right break-words max-w-[55%]"
                      style={{ color: h.value === "--" ? "#475569" : "#f1f5f9" }}
                    >
                      {h.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Hint when all fields are empty */}
              {healthInfo.every((h) => h.value === "--") && (
                <button
                  onClick={() => setShowHealthModal(true)}
                  className="w-full mt-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-all"
                  style={{ border: "1px dashed rgba(34,197,94,0.25)" }}
                >
                  + Add health information
                </button>
              )}
            </div>

            {/* Privacy & Security */}
            <div
              className="rounded-2xl p-5"
              style={{ background: "rgba(6,182,212,0.05)", border: "1px solid rgba(6,182,212,0.2)" }}
            >
              <h4 className="text-white font-bold mb-3 flex items-center gap-2">
                <FaShieldAlt className="text-cyan-400" /> Privacy &amp; Security
              </h4>
              <div className="space-y-2">
                {["Two-Factor Auth", "Data Encryption", "HIPAA Compliant"].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <FaCheckCircle className="text-cyan-400 text-xs flex-shrink-0" />
                    <span className="text-slate-400 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ═══ RIGHT COLUMN ═══ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-2 space-y-5"
          >
            {/* Personal Info Form */}
            <div
              className="rounded-2xl p-6"
              style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(30,58,138,0.3)" }}
            >
              <div className="flex items-center gap-2 mb-5">
                <HiSparkles className="text-cyan-400" />
                <h4 className="text-white font-bold">Personal Information</h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {inputFields.map((f) => (
                  <div key={f.name} className="min-w-0">
                    <label htmlFor={`profile-${f.name}`} className="text-slate-400 text-xs font-medium block mb-1.5">{f.label}</label>
                    {f.type === "select" ? (
                      <select id={`profile-${f.name}`} name={f.name} value={form[f.name] || ""} onChange={handleChange} disabled={!editing}
                        style={{ width:"100%", background:editing?"rgba(15,23,42,0.9)":"rgba(255,255,255,0.03)", border:`1px solid rgba(6,182,212,${editing?"0.35":"0.06"})`, borderRadius:"0.75rem", padding:"0.65rem 0.9rem", fontSize:"0.875rem", color: form[f.name] ? "#f1f5f9" : "#64748b", outline:"none", colorScheme:"dark" }}>
                        <option value="">Select gender</option>
                        {f.options.filter(Boolean).map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <Input id={`profile-${f.name}`} type={f.type} name={f.name} value={form[f.name]} onChange={handleChange} placeholder={f.placeholder} icon={f.icon} editing={editing}/>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <label htmlFor="profile-bio" className="text-slate-400 text-xs font-medium block mb-1.5">
                  Bio
                </label>
                <Input
                  id="profile-bio"
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Tell us about yourself"
                  editing={editing}
                  multiline
                  rows={3}
                />
              </div>
            </div>

            {/* Health Achievements */}
            <div
              className="rounded-2xl p-6"
              style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(30,58,138,0.3)" }}
            >
              <h4 className="text-white font-bold mb-4">Health Achievements</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { emoji: "🏆", label: "21 Day Streak",   color: "#f97316" },
                  { emoji: "🤖", label: "AI Explorer",     color: "#06b6d4" },
                  { emoji: "💊", label: "Medicine Pro",    color: "#8b5cf6" },
                  { emoji: "❤️", label: "Heart Healthy",   color: "#ef4444" },
                  { emoji: "🏃", label: "Active User",     color: "#22c55e" },
                  { emoji: "📊", label: "Report Master",   color: "#3b82f6" },
                  { emoji: "🛡️", label: "HIPAA Certified", color: "#06b6d4" },
                  { emoji: "⭐", label: "Premium Plus",    color: "#f59e0b" },
                ].map((b) => (
                  <div
                    key={b.label}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl text-center"
                    style={{ background: `${b.color}10`, border: `1px solid ${b.color}25` }}
                  >
                    <span className="text-2xl">{b.emoji}</span>
                    <span className="text-xs font-semibold" style={{ color: b.color }}>{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Notification Preferences — reads/writes Settings localStorage */}
            <div className="rounded-2xl p-6" style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(30,58,138,0.3)" }}>
              <h4 className="text-white font-bold mb-1">Notification Preferences</h4>
              <p className="text-slate-500 text-xs mb-4">Changes are synced with <a href="/settings" className="text-cyan-400 hover:underline">Settings → Notifications</a></p>
              <div className="space-y-3">
                {[
                  { label: "Medicine Reminders",  key: "medicineReminder",  def: true  },
                  { label: "AI Health Insights",  key: "aiInsights",        def: true  },
                  { label: "Weekly Reports",       key: "weeklyReports",     def: true  },
                  { label: "Appointment Alerts",  key: "appointmentAlerts", def: false },
                  { label: "Emergency Alerts",    key: "emergencyAlerts",   def: true  },
                ].map((p) => {
                  const saved = (() => { try { return JSON.parse(localStorage.getItem("mediassist_notif_settings") || "{}"); } catch { return {}; } })();
                  const on = p.key in saved ? saved[p.key] : p.def;
                  const toggle = () => {
                    const next = { ...saved, [p.key]: !on };
                    try { localStorage.setItem("mediassist_notif_settings", JSON.stringify(next)); } catch { /**/ }
                    toast.success(`${p.label} ${!on ? "enabled" : "disabled"}`);
                    // Force re-render via a lightweight state update
                    setForm(f => ({ ...f }));
                  };
                  return (
                    <div key={p.key} className="flex items-center justify-between py-2">
                      <span className="text-slate-300 text-sm">{p.label}</span>
                      <button
                        onClick={toggle}
                        aria-checked={on}
                        role="switch"
                        className="w-11 h-6 rounded-full relative transition-all duration-300 flex-shrink-0"
                        style={{ background: on ? "linear-gradient(135deg,#06b6d4,#3b82f6)" : "rgba(255,255,255,0.1)" }}
                      >
                        <div
                          className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-300"
                          style={{ left: on ? "calc(100% - 20px)" : "4px" }}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Health Edit Modal (portal-style, renders at root) ── */}
      <AnimatePresence>
        {showHealthModal && (
          <HealthEditModal
            savedProfile={savedProfile}
            onSave={handleHealthSave}
            onClose={() => setShowHealthModal(false)}
          />
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}

export default Profile;
