/**
 * SymptomChecker.jsx — Fully Dynamic AI Symptom Checker
 *
 * Features:
 *  - Type ANY symptom (not limited to predefined list)
 *  - Real-time autocomplete with 100+ medical symptom suggestions
 *  - Keyboard navigation (Arrow keys, Enter, Escape)
 *  - Add via Enter key or Add button
 *  - Case-insensitive duplicate detection
 *  - Input validation (rejects symbols-only, empty, <2 chars)
 *  - Animated chip tags with remove button
 *  - Connected to real Gemini AI backend (/api/ai/symptom-check)
 *  - Structured AI result display (Causes / Home Care / Doctor / Emergency)
 *  - Saves to localStorage history
 */
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import {
  FaRobot, FaSearch, FaPaperPlane, FaHeartbeat,
  FaExclamationTriangle, FaCheckCircle, FaSpinner,
  FaTimes, FaPlus, FaLightbulb, FaHospital,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import DashboardLayout from "../layouts/DashboardLayout";

/* ── Comprehensive medical symptom suggestions (100+) ─────────────── */
const SYMPTOM_SUGGESTIONS = [
  // Head & Neurological
  "Headache", "Migraine", "Dizziness", "Vertigo", "Fainting", "Confusion",
  "Memory Loss", "Difficulty Concentrating", "Numbness", "Tingling",
  "Tremors", "Seizures", "Blurred Vision", "Double Vision", "Eye Pain",
  "Ringing in Ears", "Hearing Loss", "Ear Pain", "Ear Discharge",
  // Respiratory
  "Cough", "Dry Cough", "Wet Cough", "Shortness of Breath",
  "Wheezing", "Chest Tightness", "Chest Pain", "Rapid Breathing",
  "Sore Throat", "Runny Nose", "Stuffy Nose", "Sneezing", "Loss of Smell",
  // Fever & General
  "Fever", "High Fever", "Low-Grade Fever", "Chills", "Night Sweats",
  "Fatigue", "Weakness", "Body Aches", "Malaise", "Weight Loss",
  "Weight Gain", "Loss of Appetite", "Excessive Thirst", "Excessive Hunger",
  // Digestive
  "Nausea", "Vomiting", "Diarrhea", "Constipation", "Bloating",
  "Stomach Pain", "Abdominal Pain", "Heartburn", "Acid Reflux",
  "Indigestion", "Loss of Appetite", "Blood in Stool", "Dark Stools",
  "Stomach Cramps", "Stomach Burning", "Stomach Ulcer Symptoms",
  // Heart & Circulatory
  "Heart Palpitations", "Irregular Heartbeat", "High Blood Pressure",
  "Low Blood Pressure", "Swollen Legs", "Swollen Ankles", "Swollen Feet",
  "Cold Hands", "Cold Feet", "Chest Pressure",
  // Musculoskeletal
  "Back Pain", "Lower Back Pain", "Neck Pain", "Shoulder Pain",
  "Knee Pain", "Hip Pain", "Joint Pain", "Joint Swelling", "Joint Stiffness",
  "Muscle Cramps", "Muscle Weakness", "Foot Pain", "Ankle Pain",
  "Wrist Pain", "Elbow Pain", "Finger Numbness", "Toe Pain",
  // Skin
  "Skin Rash", "Hives", "Itching", "Dry Skin", "Acne", "Eczema Symptoms",
  "Psoriasis Symptoms", "Skin Redness", "Skin Peeling", "Skin Blistering",
  "Hair Loss", "Nail Changes", "Yellowing Skin", "Yellowing Eyes",
  // Mental Health
  "Anxiety", "Depression", "Panic Attacks", "Mood Swings", "Irritability",
  "Insomnia", "Excessive Sleep", "Nightmares", "Stress", "Burnout",
  // Urinary & Reproductive
  "Frequent Urination", "Painful Urination", "Blood in Urine",
  "Urinary Incontinence", "Reduced Urination", "Pelvic Pain",
  // Metabolic / Other
  "Diabetes Symptoms", "Thyroid Problems", "Allergies", "Vision Problems",
  "Tooth Pain", "Gum Bleeding", "Mouth Ulcers", "Swollen Lymph Nodes",
  "Dehydration", "Anemia Symptoms", "Leg Cramps", "Varicose Veins",
];

/* ── Quick-add chips (visible by default) ─────────────────────────── */
const QUICK_SYMPTOMS = [
  "Headache", "Fever", "Cough", "Sore Throat", "Fatigue",
  "Nausea", "Shortness of Breath", "Chest Pain", "Back Pain",
  "Dizziness", "Runny Nose", "Body Aches", "Stomach Pain",
  "Joint Pain", "Anxiety", "Skin Rash", "Vomiting", "Diarrhea",
];

/* ── Validate that input is a meaningful symptom ──────────────────── */
function validateSymptom(input) {
  const trimmed = input.trim();
  if (!trimmed) return { valid: false, error: "Please enter a symptom." };
  if (trimmed.length < 2) return { valid: false, error: "Symptom is too short." };
  if (trimmed.length > 100) return { valid: false, error: "Symptom is too long." };
  // Reject symbols-only (no letters)
  if (!/[a-zA-Z]/.test(trimmed)) return { valid: false, error: "Please enter a valid symptom name." };
  return { valid: true };
}

/* ── Parse Gemini plain-text response into sections ──────────────── */
function parseAIResponse(text) {
  const sections = {
    possibleCauses: [],
    homeCare:       [],
    whenToVisit:    [],
    emergencySigns: [],
    disclaimer:     "",
  };

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  let currentSection = null;
  for (const line of lines) {
    const lower = line.toLowerCase();
    if (lower.includes("possible cause") || lower.includes("possible diagnos")) {
      currentSection = "possibleCauses"; continue;
    }
    if (lower.includes("home care") || lower.includes("self care") || lower.includes("home treatment")) {
      currentSection = "homeCare"; continue;
    }
    if (lower.includes("when to visit") || lower.includes("when to see") || lower.includes("doctor")) {
      currentSection = "whenToVisit"; continue;
    }
    if (lower.includes("emergency") || lower.includes("warning sign")) {
      currentSection = "emergencySigns"; continue;
    }
    if (lower.includes("disclaimer")) {
      currentSection = "disclaimer"; continue;
    }

    if (!currentSection) continue;

    const clean = line.replace(/^[\*\-\•\d\.\)]+\s*/, "").trim();
    if (!clean) continue;

    if (currentSection === "disclaimer") {
      sections.disclaimer = (sections.disclaimer ? sections.disclaimer + " " : "") + clean;
    } else if (Array.isArray(sections[currentSection]) && clean.length > 1) {
      sections[currentSection].push(clean);
    }
  }

  return sections;
}

/* ================================================================== */
function SymptomChecker() {
  const [symptoms,    setSymptoms]    = useState([]);
  const [input,       setInput]       = useState("");
  const [duration,    setDuration]    = useState("");
  const [severity,    setSeverity]    = useState("");
  const [loading,     setLoading]     = useState(false);
  const [result,      setResult]      = useState(null);
  const [rawResult,   setRawResult]   = useState("");
  const [inputError,  setInputError]  = useState("");
  const [apiError,    setApiError]    = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex,  setActiveIndex]  = useState(-1);

  const inputRef    = useRef(null);
  const dropdownRef = useRef(null);

  /* -- Autocomplete filter ----------------------------------------- */
  useEffect(() => {
    const q = input.trim().toLowerCase();
    if (!q || q.length < 1) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    const matched = SYMPTOM_SUGGESTIONS.filter((s) =>
      s.toLowerCase().includes(q)
    ).slice(0, 8);
    setSuggestions(matched);
    setShowDropdown(matched.length > 0);
    setActiveIndex(-1);
  }, [input]);

  /* -- Close dropdown on outside click ----------------------------- */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
          inputRef.current   && !inputRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* -- Add symptom -------------------------------------------------- */
  const addSymptom = useCallback((raw) => {
    const trimmed = raw.trim();
    const { valid, error } = validateSymptom(trimmed);
    if (!valid) { setInputError(error); return; }

    // Case-insensitive duplicate check
    const isDuplicate = symptoms.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase()
    );
    if (isDuplicate) {
      setInputError(`"${trimmed}" is already in your symptom list.`);
      return;
    }

    setSymptoms((prev) => [...prev, trimmed]);
    setInput("");
    setInputError("");
    setShowDropdown(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  }, [symptoms]);

  const removeSymptom = (s) => setSymptoms((prev) => prev.filter((x) => x !== s));

  /* -- Keyboard navigation ----------------------------------------- */
  const handleKeyDown = (e) => {
    if (showDropdown && suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, -1));
        return;
      }
      if (e.key === "Enter" && activeIndex >= 0) {
        e.preventDefault();
        addSymptom(suggestions[activeIndex]);
        return;
      }
      if (e.key === "Escape") {
        setShowDropdown(false);
        setActiveIndex(-1);
        return;
      }
    }
    if (e.key === "Enter") {
      e.preventDefault();
      addSymptom(input);
    }
  };

  /* -- Analyze ------------------------------------------------------- */
  const handleSubmit = async () => {
    if (symptoms.length === 0) return;
    setLoading(true);
    setResult(null);
    setRawResult("");
    setApiError("");

    const symptomText = symptoms
      .map((s, i) => `${i + 1}. ${s}`)
      .join("\n");

    const extra = [
      duration ? `Duration: ${duration}` : null,
      severity ? `Severity: ${severity}` : null,
    ].filter(Boolean).join("\n");

    const fullText = extra ? `${symptomText}\n\n${extra}` : symptomText;

    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.post(
        "/api/ai/symptom-check",
        { symptoms: fullText },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 30000 }
      );

      if (data.success) {
        const parsed = parseAIResponse(data.response);
        setResult(parsed);
        setRawResult(data.response);

        /* Persist to history */
        try {
          const history = JSON.parse(
            localStorage.getItem("mediassist_symptom_history") || "[]"
          );
          history.unshift({
            id:        Date.now(),
            timestamp: new Date().toLocaleString("en-IN", {
              day: "2-digit", month: "short", year: "numeric",
              hour: "2-digit", minute: "2-digit",
            }),
            symptoms,
            duration,
            severity,
            result: data.response,
          });
          localStorage.setItem(
            "mediassist_symptom_history",
            JSON.stringify(history.slice(0, 50))
          );
        } catch { /* ignore */ }
      } else {
        setApiError(data.message || "AI analysis failed. Please try again.");
      }
    } catch (err) {
      console.error("Symptom check error:", err);
      if (err.response?.status === 401) {
        setApiError("Session expired. Please log in again.");
      } else if (err.code === "ECONNABORTED") {
        setApiError("Request timed out. Please try again.");
      } else {
        setApiError(
          err.response?.data?.message ||
          "Could not connect to the AI service. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSymptoms([]);
    setInput("");
    setDuration("");
    setSeverity("");
    setResult(null);
    setRawResult("");
    setInputError("");
    setApiError("");
  };

  /* -- Section renderer -------------------------------------------- */
  const renderSection = (title, items, icon, color, bg, border) => {
    if (!items || items.length === 0) return null;
    return (
      <div className="rounded-xl p-4" style={{ background: bg, border: `1px solid ${border}` }}>
        <h4 className="font-bold text-sm mb-3 flex items-center gap-2" style={{ color }}>
          {icon} {title}
        </h4>
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5" style={{ background: color }} />
              <span className="text-slate-300 text-sm leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  /* ================================================================= */
  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 flex-wrap">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 6px 20px rgba(6,182,212,0.4)" }}>
            <FaRobot className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-black text-2xl">AI Symptom Checker</h1>
            <p className="text-slate-400 text-sm">Type any symptom — predefined or custom — and get an instant AI-powered analysis</p>
          </div>
          <div className="ml-auto hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.25)" }}>
            <HiSparkles className="text-cyan-400 text-sm" />
            <span className="text-cyan-300 text-sm font-semibold">Gemini AI</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── INPUT PANEL ─────────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 rounded-2xl p-6 space-y-5"
            style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(6,182,212,0.15)" }}>

            <h3 className="text-white font-bold text-lg">Enter Your Symptoms</h3>

            {/* ── Symptom Input + Autocomplete ── */}
            <div>
              <label className="text-slate-300 text-sm font-medium block mb-2">
                Type any symptom and press <kbd className="px-1.5 py-0.5 rounded text-xs font-mono"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#94a3b8" }}>
                  Enter
                </kbd> or click <strong className="text-cyan-400">Add</strong>
              </label>

              <div className="relative" ref={dropdownRef}>
                {/* Input row */}
                <div className="relative">
                  <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none" />
                  <input
                    ref={inputRef}
                    id="symptom-input"
                    type="text"
                    value={input}
                    onChange={(e) => { setInput(e.target.value); setInputError(""); }}
                    onKeyDown={handleKeyDown}
                    onFocus={() => input.trim() && setShowDropdown(suggestions.length > 0)}
                    placeholder="e.g. Stomach Pain, Ear Pain, Anxiety, Tooth Pain..."
                    autoComplete="off"
                    className="w-full pl-10 pr-24 py-3.5 rounded-xl text-sm text-white placeholder-slate-600"
                    style={{
                      background: "rgba(10,18,40,0.9)",
                      border: `1px solid ${inputError ? "#ef4444" : "rgba(30,58,138,0.5)"}`,
                      outline: "none",
                      transition: "border-color 0.2s",
                    }}
                    onFocusCapture={(e) => (e.target.style.borderColor = "#06b6d4")}
                    onBlur={(e) => (e.target.style.borderColor = inputError ? "#ef4444" : "rgba(30,58,138,0.5)")}
                  />
                  <motion.button
                    onClick={() => addSymptom(input)}
                    whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
                    style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}
                  >
                    <FaPlus className="text-xs" /> Add
                  </motion.button>
                </div>

                {/* Autocomplete Dropdown */}
                <AnimatePresence>
                  {showDropdown && suggestions.length > 0 && (
                    <motion.ul
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute z-50 left-0 right-0 mt-1 rounded-xl overflow-hidden"
                      style={{
                        background: "rgba(10,18,40,0.98)",
                        border: "1px solid rgba(6,182,212,0.25)",
                        boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
                      }}
                    >
                      {suggestions.map((s, i) => {
                        const q = input.trim().toLowerCase();
                        const idx = s.toLowerCase().indexOf(q);
                        const before = s.slice(0, idx);
                        const match  = s.slice(idx, idx + q.length);
                        const after  = s.slice(idx + q.length);
                        const isAdded = symptoms.some((x) => x.toLowerCase() === s.toLowerCase());
                        return (
                          <li key={s}>
                            <button
                              type="button"
                              onMouseDown={(e) => { e.preventDefault(); addSymptom(s); }}
                              onMouseEnter={() => setActiveIndex(i)}
                              className="w-full text-left px-4 py-2.5 text-sm flex items-center justify-between transition-colors"
                              style={{
                                background: i === activeIndex ? "rgba(6,182,212,0.12)" : "transparent",
                                color: isAdded ? "#64748b" : "#e2e8f0",
                                cursor: isAdded ? "default" : "pointer",
                              }}
                            >
                              <span>
                                {before}
                                <span style={{ color: "#06b6d4", fontWeight: 700 }}>{match}</span>
                                {after}
                              </span>
                              {isAdded && (
                                <span className="text-xs text-slate-600 ml-2 flex-shrink-0">Added</span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                      {/* Custom symptom hint when no exact match */}
                      {suggestions.every((s) => s.toLowerCase() !== input.trim().toLowerCase()) && (
                        <li>
                          <button
                            type="button"
                            onMouseDown={(e) => { e.preventDefault(); addSymptom(input); }}
                            className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 border-t"
                            style={{ borderColor: "rgba(6,182,212,0.12)", color: "#a78bfa" }}
                          >
                            <FaPlus className="text-xs" />
                            Add custom: <strong className="ml-1">"{input.trim()}"</strong>
                          </button>
                        </li>
                      )}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>

              {/* Input error */}
              <AnimatePresence>
                {inputError && (
                  <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="text-red-400 text-xs mt-1.5 flex items-center gap-1.5">
                    <FaExclamationTriangle className="text-xs" /> {inputError}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* ── Quick-Add Chips ── */}
            <div>
              <p className="text-slate-400 text-sm mb-2.5 flex items-center gap-2">
                <FaLightbulb className="text-yellow-400 text-xs" />
                Quick add common symptoms:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_SYMPTOMS.map((s) => {
                  const added = symptoms.some((x) => x.toLowerCase() === s.toLowerCase());
                  return (
                    <button key={s} onClick={() => addSymptom(s)} disabled={added}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                      style={{
                        background: added ? "rgba(6,182,212,0.18)" : "rgba(255,255,255,0.04)",
                        border: added ? "1px solid rgba(6,182,212,0.4)" : "1px solid rgba(255,255,255,0.08)",
                        color: added ? "#06b6d4" : "#94a3b8",
                        cursor: added ? "default" : "pointer",
                        transform: added ? "none" : undefined,
                      }}
                      onMouseEnter={(e) => { if (!added) { e.currentTarget.style.background = "rgba(6,182,212,0.08)"; e.currentTarget.style.borderColor = "rgba(6,182,212,0.2)"; e.currentTarget.style.color = "#e2e8f0"; } }}
                      onMouseLeave={(e) => { if (!added) { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "#94a3b8"; } }}
                    >
                      {added ? "✓ " : "+ "}{s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Selected Symptoms Chips ── */}
            <AnimatePresence>
              {symptoms.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                  <p className="text-slate-300 text-sm font-medium mb-2.5">
                    Selected symptoms <span className="text-cyan-400 font-bold">({symptoms.length})</span>:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <AnimatePresence>
                      {symptoms.map((s) => (
                        <motion.span
                          key={s}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ duration: 0.15 }}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium"
                          style={{
                            background: "rgba(6,182,212,0.1)",
                            border: "1px solid rgba(6,182,212,0.3)",
                            color: "#06b6d4",
                          }}
                        >
                          {s}
                          <button
                            onClick={() => removeSymptom(s)}
                            className="flex items-center justify-center w-4 h-4 rounded-full transition-colors"
                            style={{ color: "#06b6d4" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.2)"; e.currentTarget.style.color = "#f87171"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#06b6d4"; }}
                            title={`Remove ${s}`}
                          >
                            <FaTimes className="text-xs" />
                          </button>
                        </motion.span>
                      ))}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Duration + Severity ── */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-2">Duration</label>
                <select id="symptom-duration" value={duration} onChange={(e) => setDuration(e.target.value)}
                  className="w-full py-3 px-4 rounded-xl text-sm text-white"
                  style={{ background: "rgba(10,18,40,0.9)", border: "1px solid rgba(30,58,138,0.5)", outline: "none" }}>
                  <option value="">Select duration</option>
                  <option>Less than 1 day</option>
                  <option>1–3 days</option>
                  <option>4–7 days</option>
                  <option>1–2 weeks</option>
                  <option>More than 2 weeks</option>
                  <option>Chronic / Ongoing</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-2">Severity (1–10)</label>
                <select id="symptom-severity" value={severity} onChange={(e) => setSeverity(e.target.value)}
                  className="w-full py-3 px-4 rounded-xl text-sm text-white"
                  style={{ background: "rgba(10,18,40,0.9)", border: "1px solid rgba(30,58,138,0.5)", outline: "none" }}>
                  <option value="">Select severity</option>
                  {[...Array(10)].map((_, i) => (
                    <option key={i + 1}>{i + 1} — {i < 3 ? "Mild" : i < 7 ? "Moderate" : "Severe"}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* ── API Error ── */}
            <AnimatePresence>
              {apiError && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-start gap-3 p-3.5 rounded-xl"
                  style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)" }}>
                  <FaExclamationTriangle className="text-red-400 flex-shrink-0 mt-0.5 text-sm" />
                  <p className="text-red-300 text-sm">{apiError}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Actions ── */}
            <div className="flex gap-3">
              <motion.button
                id="analyze-btn"
                onClick={handleSubmit}
                disabled={symptoms.length === 0 || loading}
                whileHover={symptoms.length > 0 && !loading ? { scale: 1.02 } : {}}
                whileTap={symptoms.length > 0 && !loading ? { scale: 0.97 } : {}}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                  boxShadow: symptoms.length > 0 && !loading ? "0 8px 25px rgba(6,182,212,0.35)" : "none",
                }}
              >
                {loading
                  ? <><FaSpinner className="animate-spin" /> Analyzing with Gemini AI...</>
                  : <><FaPaperPlane /> Analyze {symptoms.length > 0 ? `${symptoms.length} Symptom${symptoms.length > 1 ? "s" : ""}` : "Symptoms"} with AI</>
                }
              </motion.button>
              {(result || apiError) && (
                <button onClick={reset}
                  className="px-6 py-4 rounded-xl font-semibold text-slate-300 hover:text-white transition-all"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  Reset
                </button>
              )}
            </div>
          </motion.div>

          {/* ── INFO SIDEBAR ─────────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }} className="space-y-4">

            <div className="rounded-2xl p-5" style={{ background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.2)" }}>
              <h4 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
                <HiSparkles className="text-cyan-400" /> How It Works
              </h4>
              <ul className="space-y-2.5">
                {[
                  "Type any symptom — even custom ones",
                  "AI powered by Google Gemini",
                  "Analyzes all entered symptoms together",
                  "Get personalized medical guidance",
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5"
                      style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}>
                      {i + 1}
                    </span>
                    <span className="text-slate-400 text-xs leading-relaxed">{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl p-5" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <h4 className="text-white font-bold text-sm mb-2 flex items-center gap-2">
                <FaExclamationTriangle className="text-red-400" /> Medical Disclaimer
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                This AI tool is for informational purposes only and does not replace professional
                medical advice. Always consult a licensed healthcare provider for diagnosis and treatment.
              </p>
            </div>

            <div className="rounded-2xl p-5" style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(30,58,138,0.3)" }}>
              <h4 className="text-white font-bold text-sm mb-3">Tips for Best Results</h4>
              <ul className="space-y-2">
                {[
                  "Be specific (e.g. 'Sharp chest pain' vs 'Pain')",
                  "Add all symptoms, even mild ones",
                  "Include duration and severity",
                  "Custom symptoms are fully supported",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-400 text-xs">
                    <span className="text-cyan-400 flex-shrink-0 mt-0.5">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>

        {/* ── AI RESULT ─────────────────────────────────────────────── */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl p-6 space-y-5"
              style={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(6,182,212,0.2)" }}
            >
              {/* Result Header */}
              <div className="flex items-center gap-4 flex-wrap pb-4"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: "rgba(6,182,212,0.12)", border: "1px solid rgba(6,182,212,0.25)" }}>
                  <FaRobot className="text-cyan-400 text-xl" />
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Gemini AI Analysis</p>
                  <h3 className="text-white font-black text-xl">
                    Analysis for {symptoms.length} Symptom{symptoms.length > 1 ? "s" : ""}
                  </h3>
                </div>
                <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full"
                  style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.25)" }}>
                  <FaCheckCircle className="text-cyan-400 text-xs" />
                  <span className="text-cyan-300 text-xs font-semibold">AI Complete</span>
                </div>
              </div>

              {/* Analyzed symptoms summary */}
              <div className="flex flex-wrap gap-2">
                {symptoms.map((s) => (
                  <span key={s} className="px-2.5 py-1 rounded-lg text-xs font-medium"
                    style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.2)", color: "#67e8f9" }}>
                    {s}
                  </span>
                ))}
              </div>

              {/* Structured sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderSection(
                  "Possible Causes", result.possibleCauses,
                  <FaHeartbeat />, "#06b6d4",
                  "rgba(6,182,212,0.06)", "rgba(6,182,212,0.2)"
                )}
                {renderSection(
                  "Home Care", result.homeCare,
                  <FaCheckCircle />, "#22c55e",
                  "rgba(34,197,94,0.06)", "rgba(34,197,94,0.2)"
                )}
                {renderSection(
                  "When to Visit Doctor", result.whenToVisit,
                  <FaHospital />, "#f97316",
                  "rgba(249,115,22,0.06)", "rgba(249,115,22,0.2)"
                )}
                {renderSection(
                  "Emergency Warning Signs", result.emergencySigns,
                  <FaExclamationTriangle />, "#ef4444",
                  "rgba(239,68,68,0.06)", "rgba(239,68,68,0.2)"
                )}
              </div>

              {/* Fallback: show raw if sections are all empty */}
              {result.possibleCauses.length === 0 &&
               result.homeCare.length === 0 &&
               result.whenToVisit.length === 0 &&
               result.emergencySigns.length === 0 &&
               rawResult && (
                <div className="rounded-xl p-5"
                  style={{ background: "rgba(6,182,212,0.05)", border: "1px solid rgba(6,182,212,0.15)" }}>
                  <h4 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
                    <FaRobot className="text-cyan-400" /> AI Response
                  </h4>
                  <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{rawResult}</p>
                </div>
              )}

              {/* Disclaimer */}
              {result.disclaimer && (
                <div className="rounded-xl p-4 flex items-start gap-3"
                  style={{ background: "rgba(249,115,22,0.06)", border: "1px solid rgba(249,115,22,0.2)" }}>
                  <FaExclamationTriangle className="text-orange-400 flex-shrink-0 mt-0.5 text-sm" />
                  <p className="text-slate-400 text-xs leading-relaxed">{result.disclaimer}</p>
                </div>
              )}

              {/* Always-show disclaimer */}
              <div className="rounded-xl p-4 flex items-start gap-3"
                style={{ background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)" }}>
                <FaExclamationTriangle className="text-red-400 flex-shrink-0 mt-0.5 text-sm" />
                <p className="text-slate-400 text-xs leading-relaxed">
                  This AI analysis is for informational purposes only. It does not constitute
                  a medical diagnosis. Please consult a qualified healthcare professional
                  for proper evaluation and treatment.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </DashboardLayout>
  );
}

export default SymptomChecker;
