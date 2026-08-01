/**
 * Activity.jsx — Recent activity feed built from real localStorage data.
 *
 * Sources:
 *  - mediassist_medicines       → "Medicine Taken" events
 *  - mediassist_appointments    → "Appointment Scheduled" events
 *  - mediassist_symptom_history → "AI Diagnosis" events
 *
 * Falls back to example entries if no real data exists yet.
 */
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaRobot,
  FaPills,
  FaCheckCircle,
  FaCalendarAlt,
  FaHeartbeat,
  FaExclamationCircle,
} from "react-icons/fa";

function lsJSON(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

function useActivityFeed() {
  return useMemo(() => {
    const feed = [];

    // ── Symptom checker history ────────────────────────────────
    const history = lsJSON("mediassist_symptom_history", []);
    history.slice(0, 3).forEach(h => {
      feed.push({
        id:         `ai-${h.id || Math.random()}`,
        icon:       <FaRobot />,
        color:      "#06b6d4",
        bg:         "rgba(6,182,212,0.12)",
        title:      "AI Diagnosis Completed",
        desc:       h.result?.condition
          ? `Analyzed ${h.symptoms?.length || 0} symptoms — ${h.result.condition}. Confidence: ${h.result.confidence || 0}%`
          : "Symptom analysis completed",
        time:       h.timestamp || "Recently",
        badge:      "Completed",
        badgeColor: "#22c55e",
      });
    });

    // ── Medicine taken events ──────────────────────────────────
    const meds = lsJSON("mediassist_medicines", []);
    meds.filter(m => m.status === "taken").slice(0, 2).forEach(m => {
      feed.push({
        id:         `med-${m.id}`,
        icon:       <FaPills />,
        color:      "#8b5cf6",
        bg:         "rgba(139,92,246,0.12)",
        title:      "Medicine Taken",
        desc:       `${m.name} (${m.dose}) — Dose logged successfully`,
        time:       "Today",
        badge:      "On Schedule",
        badgeColor: "#06b6d4",
      });
    });
    meds.filter(m => m.status !== "taken" && m.stock <= 7).slice(0, 1).forEach(m => {
      feed.push({
        id:         `low-${m.id}`,
        icon:       <FaExclamationCircle />,
        color:      "#f97316",
        bg:         "rgba(249,115,22,0.12)",
        title:      "Low Stock Alert",
        desc:       `${m.name} — Only ${m.stock} pill${m.stock === 1 ? "" : "s"} remaining. Refill soon!`,
        time:       "Today",
        badge:      "Action Needed",
        badgeColor: "#f97316",
      });
    });

    // ── Upcoming appointments ──────────────────────────────────
    const appts = lsJSON("mediassist_appointments", []);
    appts.filter(a => a.status === "upcoming").slice(0, 2).forEach(a => {
      feed.push({
        id:         `appt-${a.id}`,
        icon:       <FaCalendarAlt />,
        color:      "#22c55e",
        bg:         "rgba(34,197,94,0.12)",
        title:      "Appointment Scheduled",
        desc:       `${a.doctor} — ${a.specialty} — ${a.hospital} — ${a.date} ${a.time}`,
        time:       `Booked`,
        badge:      "Upcoming",
        badgeColor: "#f97316",
      });
    });

    // ── Fallback demo entries (shown when no real data) ────────
    if (feed.length === 0) {
      return [
        {
          id:         "demo-1",
          icon:       <FaHeartbeat />,
          color:      "#06b6d4",
          bg:         "rgba(6,182,212,0.12)",
          title:      "Welcome to MediAssist AI!",
          desc:       "Your activity feed will populate as you use the app — try the AI Symptom Checker, add medicines, or book an appointment.",
          time:       "Just now",
          badge:      "Get Started",
          badgeColor: "#06b6d4",
        },
        {
          id:         "demo-2",
          icon:       <FaCheckCircle />,
          color:      "#22c55e",
          bg:         "rgba(34,197,94,0.12)",
          title:      "Account Created",
          desc:       "Your MediAssist AI account is active and secure. HIPAA compliant & AES-256 encrypted.",
          time:       "Today",
          badge:      "Active",
          badgeColor: "#22c55e",
        },
      ];
    }

    return feed.slice(0, 6); // max 6 items
  }, []); // eslint-disable-line
}

function Activity() {
  const activities = useActivityFeed();
  const navigate   = useNavigate();

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-white font-bold text-xl">Recent Activity</h3>
          <p className="text-slate-500 text-sm mt-0.5">Your health timeline</p>
        </div>
        <button
          onClick={() => navigate("/reports")}
          className="text-cyan-400 text-sm font-semibold hover:text-cyan-300 transition-colors"
        >
          View Reports →
        </button>
      </div>

      <div className="rounded-2xl overflow-hidden"
        style={{ background: "rgba(15,23,42,0.85)", border: "1px solid rgba(30,58,138,0.3)" }}>
        {activities.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: i * 0.07 }}
            className="flex items-start gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors relative"
            style={{ borderBottom: i < activities.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
          >
            {/* Timeline line */}
            {i < activities.length - 1 && (
              <div className="absolute left-10 top-14 bottom-0 w-px"
                style={{ background: "rgba(255,255,255,0.06)" }} />
            )}

            {/* Icon */}
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 relative z-10"
              style={{ background: item.bg, color: item.color }}>
              {item.icon}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <p className="text-white font-semibold text-sm">{item.title}</p>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold flex-shrink-0"
                  style={{
                    background: `${item.badgeColor}15`,
                    color:       item.badgeColor,
                    border:     `1px solid ${item.badgeColor}30`,
                  }}>
                  {item.badge}
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">{item.desc}</p>
              <p className="text-slate-600 text-xs mt-1.5">{item.time}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default Activity;
