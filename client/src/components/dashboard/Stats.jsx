/**
 * Stats.jsx — Dashboard stats that read REAL data from localStorage.
 *
 * Values computed from:
 *  - Active Medicines  → mediassist_medicines
 *  - Upcoming Appts    → mediassist_appointments
 *  - Symptom Sessions  → mediassist_symptom_history
 *  - Health Score      → computed from medicine adherence + appointments
 */
import { useEffect, useRef, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  FaHeartbeat,
  FaRobot,
  FaPills,
  FaCalendarAlt,
  FaArrowUp,
} from "react-icons/fa";

/* ── Helpers ─────────────────────────────────────────────────── */
function lsJSON(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

function useRealStats() {
  return useMemo(() => {
    const meds    = lsJSON("mediassist_medicines",       []);
    const appts   = lsJSON("mediassist_appointments",    []);
    const history = lsJSON("mediassist_symptom_history", []);

    const activeMeds    = meds.length;
    const takenToday    = meds.filter(m => m.status === "taken").length;
    const upcoming      = appts.filter(a => a.status === "upcoming").length;
    const aiSessions    = history.length;

    // Simple health score: base 70 + up to 20 for medicine adherence + 10 for appointments
    const adherence  = activeMeds > 0 ? takenToday / activeMeds : 0;
    const scoreRaw   = Math.round(70 + adherence * 20 + Math.min(upcoming, 3) * 3);
    const healthScore = Math.min(scoreRaw, 99);

    // Next medicine time
    const untakenMeds = meds.filter(m => m.status !== "taken" && m.times?.length > 0);
    const nextDose    = untakenMeds.length > 0
      ? `Next: ${untakenMeds[0].times[0]}`
      : activeMeds > 0 ? "All taken today ✓" : "No medicines";

    return [
      {
        id:     "health-score",
        label:  "Health Score",
        value:  healthScore,
        suffix: "%",
        change: adherence >= 0.8 ? "+On Track" : activeMeds === 0 ? "No data yet" : "Take meds",
        up:     adherence >= 0.5,
        icon:   <FaHeartbeat />,
        color:  "#06b6d4",
        bg:     "rgba(6,182,212,0.1)",
        border: "rgba(6,182,212,0.2)",
        sub:    adherence === 1 ? "Perfect today!" : "Based on adherence",
      },
      {
        id:     "ai-diagnoses",
        label:  "AI Sessions",
        value:  aiSessions,
        suffix: "",
        change: aiSessions > 0 ? `${aiSessions} total` : "Start first",
        up:     true,
        icon:   <FaRobot />,
        color:  "#8b5cf6",
        bg:     "rgba(139,92,246,0.1)",
        border: "rgba(139,92,246,0.2)",
        sub:    "Symptom checks done",
      },
      {
        id:     "active-medicines",
        label:  "Active Medicines",
        value:  activeMeds,
        suffix: "",
        change: nextDose,
        up:     true,
        icon:   <FaPills />,
        color:  "#22c55e",
        bg:     "rgba(34,197,94,0.1)",
        border: "rgba(34,197,94,0.2)",
        sub:    `${takenToday} of ${activeMeds} taken today`,
      },
      {
        id:     "appointments",
        label:  "Upcoming Appts",
        value:  upcoming,
        suffix: "",
        change: upcoming > 0 ? `${upcoming} scheduled` : "None booked",
        up:     upcoming > 0,
        icon:   <FaCalendarAlt />,
        color:  "#f97316",
        bg:     "rgba(249,115,22,0.1)",
        border: "rgba(249,115,22,0.2)",
        sub:    "Doctor appointments",
      },
    ];
  }, []); // eslint-disable-line — intentionally runs once per mount; page refresh re-reads LS
}

/* ── AnimatedCounter ─────────────────────────────────────────── */
function AnimatedCounter({ value, active }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    const duration  = 1500;
    const increment = value / (duration / 16);
    let current     = 0;
    const timer     = setInterval(() => {
      current += increment;
      if (current >= value) { setCount(value); clearInterval(timer); }
      else                  { setCount(Math.floor(current)); }
    }, 16);
    return () => clearInterval(timer);
  }, [active, value]);
  return <span>{count}</span>;
}

/* ── Stats component ─────────────────────────────────────────── */
function Stats() {
  const stats    = useRealStats();
  const [active, setActive] = useState(false);
  const ref      = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setActive(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.1 }}
          whileHover={{ y: -4, scale: 1.02 }}
          className="relative rounded-2xl p-5 overflow-hidden cursor-default"
          style={{ background: "rgba(15,23,42,0.85)", border: `1px solid ${stat.border}` }}
        >
          {/* Glow */}
          <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-20"
            style={{ background: `radial-gradient(circle, ${stat.color}, transparent)` }} />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg"
                style={{ background: stat.bg, border: `1px solid ${stat.border}`, color: stat.color }}>
                {stat.icon}
              </div>
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{ background: `${stat.color}15`, color: stat.color }}>
                {stat.up && <FaArrowUp className="text-xs" />}
                <span>{stat.change}</span>
              </div>
            </div>
            <div className="text-3xl font-black mb-0.5" style={{ color: stat.color }}>
              <AnimatedCounter value={stat.value} active={active} />
              {stat.suffix}
            </div>
            <p className="text-white font-semibold text-sm">{stat.label}</p>
            <p className="text-slate-500 text-xs mt-0.5">{stat.sub}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default Stats;
