import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaRobot,
  FaPills,
  FaChartLine,
  FaHospital,
  FaArrowRight,
} from "react-icons/fa";

const features = [
  {
    icon: <FaRobot />,
    color: "#06b6d4",
    bg: "rgba(6,182,212,0.1)",
    border: "rgba(6,182,212,0.2)",
    title: "AI Symptom Checker",
    description:
      "Describe your symptoms and get instant AI-powered diagnosis with treatment recommendations.",
    path: "/symptom-checker",
    cta: "Start Diagnosis",
    badge: "AI Powered",
    badgeBg: "rgba(6,182,212,0.15)",
    badgeColor: "#06b6d4",
  },
  {
    icon: <FaPills />,
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.1)",
    border: "rgba(139,92,246,0.2)",
    title: "Medicine Reminder",
    description:
      "Never miss a dose with smart medication scheduling and intelligent refill alerts.",
    path: "/medicine",
    cta: "Manage Medicines",
    badge: "3 Active",
    badgeBg: "rgba(139,92,246,0.15)",
    badgeColor: "#8b5cf6",
  },
  {
    icon: <FaChartLine />,
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    border: "rgba(34,197,94,0.2)",
    title: "Health Reports",
    description:
      "Beautiful analytics and trend analysis of your health data with exportable reports.",
    path: "/reports",
    cta: "View Reports",
    badge: "Weekly Ready",
    badgeBg: "rgba(34,197,94,0.15)",
    badgeColor: "#22c55e",
  },
  {
    icon: <FaHospital />,
    color: "#f97316",
    bg: "rgba(249,115,22,0.1)",
    border: "rgba(249,115,22,0.2)",
    title: "Nearby Hospitals",
    description:
      "Find the best hospitals and clinics near you with real-time availability and directions.",
    path: "/hospitals",
    cta: "Find Hospitals",
    badge: "5 Nearby",
    badgeBg: "rgba(249,115,22,0.15)",
    badgeColor: "#f97316",
  },
];

function FeatureGrid() {
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-white font-bold text-xl">Quick Access</h3>
          <p className="text-slate-500 text-sm mt-0.5">Jump to your most-used features</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            whileHover={{ y: -5 }}
            className="group rounded-2xl p-5 flex flex-col gap-4"
            style={{
              background: "rgba(15,23,42,0.85)",
              border: `1px solid ${f.border}`,
              transition: "all 0.3s ease",
            }}
          >
            {/* Icon + Badge */}
            <div className="flex items-start justify-between">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-transform duration-300 group-hover:scale-110"
                style={{ background: f.bg, border: `1px solid ${f.border}`, color: f.color }}
              >
                {f.icon}
              </div>
              <span
                className="px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{ background: f.badgeBg, color: f.badgeColor }}
              >
                {f.badge}
              </span>
            </div>

            {/* Text */}
            <div className="flex-1">
              <h4 className="text-white font-bold text-base mb-1.5">{f.title}</h4>
              <p className="text-slate-400 text-sm leading-relaxed">{f.description}</p>
            </div>

            {/* Button */}
            <Link
              to={f.path}
              className="group/btn w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300"
              style={{
                background: `${f.color}15`,
                border: `1px solid ${f.border}`,
                color: f.color,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = f.color;
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = `${f.color}15`;
                e.currentTarget.style.color = f.color;
              }}
            >
              {f.cta}
              <FaArrowRight className="text-xs group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default FeatureGrid;
