import { motion } from "framer-motion";
import {
  FaRobot,
  FaPills,
  FaChartLine,
  FaHospital,
  FaCalendarAlt,
  FaShieldAlt,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

const features = [
  {
    icon: <FaRobot />,
    color: "#06b6d4",
    gradient: "from-cyan-500/20 to-blue-500/10",
    border: "rgba(6,182,212,0.25)",
    title: "AI Symptom Checker",
    description:
      "Describe your symptoms and receive instant AI-powered diagnosis with treatment recommendations based on 10M+ medical records.",
    tags: ["Instant Analysis", "Medical AI", "Reliable"],
  },
  {
    icon: <FaPills />,
    color: "#8b5cf6",
    gradient: "from-purple-500/20 to-pink-500/10",
    border: "rgba(139,92,246,0.25)",
    title: "Medicine Reminder",
    description:
      "Never miss a dose with intelligent medication scheduling, dosage tracking, and refill reminders personalized to your routine.",
    tags: ["Smart Alerts", "Dose Tracking", "Refill Reminders"],
  },
  {
    icon: <FaChartLine />,
    color: "#22c55e",
    gradient: "from-green-500/20 to-emerald-500/10",
    border: "rgba(34,197,94,0.25)",
    title: "Health Reports",
    description:
      "Get beautiful, comprehensive health analytics with weekly insights, trend analysis, and exportable reports for your doctor.",
    tags: ["Analytics", "Insights", "Exportable"],
  },
  {
    icon: <FaHospital />,
    color: "#f97316",
    gradient: "from-orange-500/20 to-red-500/10",
    border: "rgba(249,115,22,0.25)",
    title: "Nearby Hospitals",
    description:
      "Locate the best hospitals and clinics near you with real-time availability, ratings, emergency contacts, and directions.",
    tags: ["GPS Powered", "Real-time", "Emergency"],
  },
  {
    icon: <FaCalendarAlt />,
    color: "#3b82f6",
    gradient: "from-blue-500/20 to-indigo-500/10",
    border: "rgba(59,130,246,0.25)",
    title: "Appointments",
    description:
      "Schedule, manage, and track your doctor appointments with automated reminders and video consultation integration.",
    tags: ["Scheduling", "Video Calls", "Reminders"],
  },
  {
    icon: <FaShieldAlt />,
    color: "#ec4899",
    gradient: "from-pink-500/20 to-rose-500/10",
    border: "rgba(236,72,153,0.25)",
    title: "Privacy & Security",
    description:
      "Your health data is protected with enterprise-grade encryption, HIPAA compliance, and zero-knowledge architecture.",
    tags: ["HIPAA", "Encrypted", "Zero-Knowledge"],
  },
];

function Features() {
  return (
    <section id="features" className="py-28 relative">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
            style={{
              background: "rgba(6,182,212,0.1)",
              border: "1px solid rgba(6,182,212,0.25)",
            }}
          >
            <HiSparkles className="text-cyan-400 text-sm" />
            <span className="text-cyan-300 text-sm font-semibold">Everything You Need</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-white mb-4"
          >
            Powerful{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              AI Features
            </span>{" "}
            for Your Health
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-slate-400 text-lg max-w-2xl mx-auto"
          >
            From AI diagnosis to medicine reminders — MediAssist gives you a complete healthcare
            ecosystem right in your pocket.
          </motion.p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="group rounded-3xl p-6 cursor-default"
              style={{
                background:
                  "linear-gradient(135deg, rgba(15,23,42,0.9), rgba(15,23,42,0.7))",
                border: `1px solid ${f.border}`,
                boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
              }}
            >
              {/* Icon */}
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-5 transition-transform duration-300 group-hover:scale-110"
                style={{
                  background: `linear-gradient(135deg, ${f.color}20, ${f.color}08)`,
                  border: `1px solid ${f.border}`,
                  color: f.color,
                  boxShadow: `0 4px 20px ${f.color}25`,
                }}
              >
                {f.icon}
              </div>

              <h3 className="text-white font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">{f.description}</p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {f.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full text-xs font-semibold"
                    style={{
                      background: `${f.color}15`,
                      color: f.color,
                      border: `1px solid ${f.color}30`,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;
