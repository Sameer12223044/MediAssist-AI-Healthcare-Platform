import { useState } from "react";
import { motion } from "framer-motion";
import {
  FaRobot,
  FaSearch,
  FaPaperPlane,
  FaHeartbeat,
  FaExclamationTriangle,
  FaCheckCircle,
  FaSpinner,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import DashboardLayout from "../layouts/DashboardLayout";

const commonSymptoms = [
  "Headache", "Fever", "Cough", "Sore Throat", "Fatigue",
  "Nausea", "Shortness of Breath", "Chest Pain", "Back Pain",
  "Dizziness", "Runny Nose", "Body Aches",
];

const mockResults = {
  condition: "Seasonal Allergic Rhinitis",
  confidence: 87,
  severity: "Mild",
  severityColor: "#22c55e",
  description:
    "Based on your symptoms, you may be experiencing seasonal allergic rhinitis (hay fever). This is caused by your immune system overreacting to outdoor or indoor allergens such as pollen, dust mites, or pet dander.",
  recommendations: [
    "Take an antihistamine (e.g., cetirizine, loratadine)",
    "Use a saline nasal rinse twice daily",
    "Avoid outdoor activities during peak pollen hours (5–10 AM)",
    "Keep windows closed and use air conditioning",
    "Consult an allergist if symptoms persist beyond 2 weeks",
  ],
  doctorRequired: false,
};

function SymptomChecker() {
  const [symptoms, setSymptoms] = useState([]);
  const [input, setInput] = useState("");
  const [duration, setDuration] = useState("");
  const [severity, setSeverity] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const addSymptom = (s) => {
    const trimmed = s.trim();
    if (trimmed && !symptoms.includes(trimmed)) {
      setSymptoms((prev) => [...prev, trimmed]);
      setInput("");
    }
  };

  const removeSymptom = (s) => setSymptoms((prev) => prev.filter((sym) => sym !== s));

  const handleKeyDown = (e) => {
    if (e.key === "Enter") addSymptom(input);
  };

  const handleSubmit = async () => {
    if (symptoms.length === 0) return;
    setLoading(true);
    setResult(null);
    await new Promise((r) => setTimeout(r, 2500));
    const analysisResult = mockResults;
    setResult(analysisResult);
    setLoading(false);

    /* ── Persist session to localStorage ── */
    try {
      const history = JSON.parse(localStorage.getItem("mediassist_symptom_history") || "[]");
      const entry = {
        id:        Date.now(),
        timestamp: new Date().toLocaleString("en-IN", { day:"2-digit", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit" }),
        symptoms,
        duration,
        severity,
        result:    analysisResult,
      };
      history.unshift(entry); // newest first
      localStorage.setItem("mediassist_symptom_history", JSON.stringify(history.slice(0, 50)));
    } catch { /**/ }
  };

  const reset = () => {
    setSymptoms([]);
    setInput("");
    setDuration("");
    setSeverity("");
    setResult(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 flex-wrap"
        >
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
              boxShadow: "0 6px 20px rgba(6,182,212,0.4)",
            }}
          >
            <FaRobot className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-black text-2xl">AI Symptom Checker</h1>
            <p className="text-slate-400 text-sm">
              Describe your symptoms and get an instant AI-powered diagnosis
            </p>
          </div>
          <div
            className="ml-auto hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.25)" }}
          >
            <HiSparkles className="text-cyan-400 text-sm" />
            <span className="text-cyan-300 text-sm font-semibold">AI Ready</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 rounded-2xl p-6 space-y-6"
            style={{
              background: "rgba(15,23,42,0.85)",
              border: "1px solid rgba(6,182,212,0.15)",
            }}
          >
            <h3 className="text-white font-bold text-lg">Enter Your Symptoms</h3>

            {/* Symptom Input */}
            <div>
              <label className="text-slate-300 text-sm font-medium block mb-2">
                Type a symptom and press Enter
              </label>
              <div className="relative">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input
                  id="symptom-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. Headache, Fever, Cough..."
                  className="w-full pl-10 pr-24 py-3 rounded-xl text-sm text-white placeholder-slate-600"
                  style={{
                    background: "rgba(15,23,42,0.9)",
                    border: "1px solid rgba(30,58,138,0.5)",
                    outline: "none",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#06b6d4")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(30,58,138,0.5)")}
                />
                <button
                  onClick={() => addSymptom(input)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg text-sm font-semibold text-white"
                  style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}
                >
                  Add
                </button>
              </div>
            </div>

            {/* Common Symptoms Quick-Add */}
            <div>
              <p className="text-slate-400 text-sm mb-3">Quick add common symptoms:</p>
              <div className="flex flex-wrap gap-2">
                {commonSymptoms.map((s) => (
                  <button
                    key={s}
                    onClick={() => addSymptom(s)}
                    disabled={symptoms.includes(s)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                    style={{
                      background: symptoms.includes(s) ? "rgba(6,182,212,0.2)" : "rgba(255,255,255,0.05)",
                      border: symptoms.includes(s) ? "1px solid rgba(6,182,212,0.4)" : "1px solid rgba(255,255,255,0.08)",
                      color: symptoms.includes(s) ? "#06b6d4" : "#94a3b8",
                      cursor: symptoms.includes(s) ? "default" : "pointer",
                    }}
                  >
                    {symptoms.includes(s) ? "✓ " : "+ "}{s}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Symptoms */}
            {symptoms.length > 0 && (
              <div>
                <p className="text-slate-300 text-sm font-medium mb-2">
                  Selected symptoms ({symptoms.length}):
                </p>
                <div className="flex flex-wrap gap-2">
                  {symptoms.map((s) => (
                    <span
                      key={s}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium"
                      style={{
                        background: "rgba(6,182,212,0.12)",
                        border: "1px solid rgba(6,182,212,0.3)",
                        color: "#06b6d4",
                      }}
                    >
                      {s}
                      <button
                        onClick={() => removeSymptom(s)}
                        className="hover:text-red-400 transition-colors text-xs font-bold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Duration + Severity */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-2">Duration</label>
                <select
                  id="symptom-duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full py-3 px-4 rounded-xl text-sm text-white"
                  style={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(30,58,138,0.5)", outline: "none" }}
                >
                  <option value="">Select duration</option>
                  <option>Less than 1 day</option>
                  <option>1–3 days</option>
                  <option>4–7 days</option>
                  <option>1–2 weeks</option>
                  <option>More than 2 weeks</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-2">Severity (1–10)</label>
                <select
                  id="symptom-severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full py-3 px-4 rounded-xl text-sm text-white"
                  style={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(30,58,138,0.5)", outline: "none" }}
                >
                  <option value="">Select severity</option>
                  {[...Array(10)].map((_, i) => (
                    <option key={i + 1}>
                      {i + 1} — {i < 3 ? "Mild" : i < 7 ? "Moderate" : "Severe"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                id="analyze-btn"
                onClick={handleSubmit}
                disabled={symptoms.length === 0 || loading}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white text-sm transition-all duration-300 disabled:opacity-50"
                style={{
                  background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                  boxShadow: symptoms.length > 0 ? "0 8px 25px rgba(6,182,212,0.35)" : "none",
                  cursor: symptoms.length === 0 || loading ? "not-allowed" : "pointer",
                  transform: symptoms.length > 0 && !loading ? undefined : "none",
                }}
              >
                {loading ? (
                  <><FaSpinner className="animate-spin" /> Analyzing with AI...</>
                ) : (
                  <><FaPaperPlane /> Analyze with AI</>
                )}
              </button>
              {result && (
                <button
                  onClick={reset}
                  className="px-6 py-4 rounded-xl font-semibold text-slate-300 hover:text-white transition-all"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  Reset
                </button>
              )}
            </div>
          </motion.div>

          {/* Info Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-4"
          >
            {/* How It Works */}
            <div
              className="rounded-2xl p-5"
              style={{ background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.2)" }}
            >
              <h4 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
                <HiSparkles className="text-cyan-400" /> How It Works
              </h4>
              <ul className="space-y-2.5">
                {[
                  "Enter your symptoms above",
                  "AI analyzes 10M+ medical records",
                  "Get instant diagnosis",
                  "Follow personalized recommendations",
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5"
                      style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-slate-400 text-xs leading-relaxed">{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Disclaimer */}
            <div
              className="rounded-2xl p-5"
              style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)" }}
            >
              <h4 className="text-white font-bold text-sm mb-2 flex items-center gap-2">
                <FaExclamationTriangle className="text-red-400" /> Medical Disclaimer
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                This AI tool is for informational purposes only and does not replace professional
                medical advice. Always consult a licensed healthcare provider for diagnosis and treatment.
              </p>
            </div>

            {/* AI Stats */}
            <div
              className="rounded-2xl p-5"
              style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(30,58,138,0.3)" }}
            >
              <h4 className="text-white font-bold text-sm mb-3">AI Accuracy Stats</h4>
              <div className="space-y-3">
                {[
                  { label: "Overall Accuracy", value: 98, color: "#06b6d4" },
                  { label: "Common Conditions", value: 99, color: "#22c55e" },
                  { label: "Rare Conditions", value: 91, color: "#f97316" },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">{s.label}</span>
                      <span className="font-bold" style={{ color: s.color }}>{s.value}%</span>
                    </div>
                    <div className="h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${s.value}%`, background: `linear-gradient(90deg, ${s.color}, ${s.color}99)` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* AI Result */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl p-6"
            style={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(34,197,94,0.25)" }}
          >
            <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                  style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}
                >
                  <FaCheckCircle />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">AI Diagnosis Result</p>
                  <h3 className="text-white font-black text-xl">{result.condition}</h3>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <div
                  className="flex items-center gap-2 px-4 py-2 rounded-xl"
                  style={{ background: `${result.severityColor}15`, border: `1px solid ${result.severityColor}30` }}
                >
                  <FaHeartbeat style={{ color: result.severityColor }} />
                  <span className="font-bold text-sm" style={{ color: result.severityColor }}>
                    {result.severity} Severity
                  </span>
                </div>
                <div
                  className="px-4 py-2 rounded-xl text-sm font-bold"
                  style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.3)", color: "#06b6d4" }}
                >
                  {result.confidence}% Confidence
                </div>
              </div>
            </div>

            <p className="text-slate-300 leading-relaxed mb-6">{result.description}</p>

            <h4 className="text-white font-bold text-base mb-3">Recommendations:</h4>
            <ul className="space-y-2.5">
              {result.recommendations.map((r, i) => (
                <li key={i} className="flex items-start gap-3">
                  <FaCheckCircle className="text-green-400 mt-0.5 flex-shrink-0 text-sm" />
                  <span className="text-slate-300 text-sm">{r}</span>
                </li>
              ))}
            </ul>

            <div
              className="mt-5 p-4 rounded-xl flex items-start gap-3"
              style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}
            >
              <FaCheckCircle className="text-green-400 flex-shrink-0 mt-0.5" />
              <p className="text-slate-300 text-sm">
                This condition appears manageable at home. Monitor your symptoms and visit a doctor
                if they worsen or persist beyond 2 weeks.
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default SymptomChecker;
