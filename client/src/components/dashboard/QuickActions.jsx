import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaRobot,
  FaPills,
  FaChartLine,
  FaHospital,
  FaCalendarAlt,
  FaPhone,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

const actions = [
  { icon: <FaRobot />,       label: "AI Symptom Check", sub: "Check symptoms",       path: "/symptom-checker", color: "#06b6d4" },
  { icon: <FaPills />,       label: "Medicine",         sub: "Track medications",    path: "/medicine",        color: "#8b5cf6" },
  { icon: <FaChartLine />,   label: "Reports",          sub: "View analytics",       path: "/reports",         color: "#22c55e" },
  { icon: <FaHospital />,    label: "Hospitals",        sub: "Find nearby",          path: "/hospitals",       color: "#f97316" },
  { icon: <FaCalendarAlt />, label: "Appointments",     sub: "Book a visit",         path: "/appointments",    color: "#3b82f6" },
  { icon: <FaPhone />,       label: "Emergency",        sub: "Emergency contacts",   path: "/emergency",       color: "#ef4444" },
];

function QuickActions() {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: "rgba(15,23,42,0.85)",
        border: "1px solid rgba(30,58,138,0.3)",
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <HiSparkles className="text-cyan-400 text-sm" />
        <h4 className="text-white font-bold text-base">Quick Actions</h4>
      </div>

      {/* 6-column grid — comfortable at full width */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {actions.map((a, i) => (
          <motion.div
            key={a.label}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.96 }}
          >
            <Link
              to={a.path}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl transition-all duration-200 w-full"
              style={{
                background: `${a.color}0d`,
                border: `1px solid ${a.color}22`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background   = `${a.color}20`;
                e.currentTarget.style.borderColor  = `${a.color}45`;
                e.currentTarget.style.boxShadow    = `0 8px 24px ${a.color}20`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background   = `${a.color}0d`;
                e.currentTarget.style.borderColor  = `${a.color}22`;
                e.currentTarget.style.boxShadow    = "none";
              }}
            >
              {/* Icon */}
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                style={{ background: `${a.color}18`, color: a.color }}
              >
                {a.icon}
              </div>
              {/* Label */}
              <div className="text-center">
                <p className="text-white text-xs font-semibold leading-tight">{a.label}</p>
                <p className="text-slate-500 text-xs mt-0.5 leading-tight hidden sm:block">{a.sub}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default QuickActions;
