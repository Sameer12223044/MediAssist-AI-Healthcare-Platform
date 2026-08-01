import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaRobot, FaArrowRight, FaHeartbeat, FaShieldAlt } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { useAuth } from "../../context/AuthContext";

function Welcome() {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] || "User";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative rounded-3xl"
      style={{
        background:
          "linear-gradient(135deg, rgba(6,182,212,0.15) 0%, rgba(59,130,246,0.12) 50%, rgba(139,92,246,0.1) 100%)",
        border: "1px solid rgba(6,182,212,0.25)",
        minHeight: 200,
        // No overflow-hidden so badges and the bounce animation are never clipped
      }}
    >
      {/* Background orbs — clipped to the card via a clipPath wrapper */}
      <div
        className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="absolute -top-10 -left-10 w-48 h-48 rounded-full blur-3xl opacity-30"
          style={{ background: "radial-gradient(circle, #06b6d4, transparent)" }}
        />
        <div
          className="absolute -bottom-10 right-1/3 w-64 h-64 rounded-full blur-3xl opacity-20"
          style={{ background: "radial-gradient(circle, #8b5cf6, transparent)" }}
        />
        {/* Grid lines */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(6,182,212,0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* Content row — extra padding on right to give robot breathing room */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between p-8 gap-8">

        {/* ── Left: Text section ── */}
        <div className="flex-1 min-w-0">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4"
            style={{
              background: "rgba(6,182,212,0.15)",
              border: "1px solid rgba(6,182,212,0.3)",
            }}
          >
            <HiSparkles className="text-cyan-400 text-xs" />
            <span className="text-cyan-300 text-xs font-semibold">AI-Powered Dashboard</span>
          </div>

          <h2 className="text-3xl lg:text-4xl font-black text-white mb-2">
            Hello,{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {firstName}! 👋
            </span>
          </h2>
          <p className="text-slate-300 text-lg mb-6">
            Welcome back to{" "}
            <span className="text-white font-semibold">MediAssist AI.</span>
            <br />
            <span className="text-slate-400 text-base">
              Your health score is looking great today.
            </span>
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/symptom-checker"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-all duration-300 hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                boxShadow: "0 6px 20px rgba(6,182,212,0.4)",
              }}
            >
              <FaRobot />
              Start AI Diagnosis
              <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/reports"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-all duration-200"
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              View Reports
            </Link>
          </div>
        </div>

        {/* ── Right: Robot illustration ──
            Extra padding (pt-6 pb-6 px-6) gives the absolutely-positioned
            badges room so they never overflow the visible area */}
        <div
          className="flex-shrink-0 hidden sm:flex items-center justify-center"
          style={{ padding: "1.75rem" }}  /* uniform gap so badges stay visible */
        >
          {/* Floating robot — bounce animation is now unclipped */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="relative"
          >
            {/* Robot body */}
            <div
              className="w-36 h-36 rounded-3xl flex items-center justify-center relative"
              style={{
                background:
                  "linear-gradient(135deg, rgba(6,182,212,0.2), rgba(59,130,246,0.15))",
                border: "2px solid rgba(6,182,212,0.3)",
                boxShadow:
                  "0 0 40px rgba(6,182,212,0.3), inset 0 0 20px rgba(6,182,212,0.05)",
              }}
            >
              <FaRobot className="text-cyan-400" style={{ fontSize: 64 }} />

              {/* Pulse ring */}
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-3xl"
                style={{ border: "2px solid rgba(6,182,212,0.4)" }}
              />
            </div>

            {/* "AI Active" badge — bottom-right of robot box */}
            <div
              className="absolute -bottom-4 -right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full whitespace-nowrap"
              style={{
                background: "rgba(34,197,94,0.15)",
                border: "1px solid rgba(34,197,94,0.3)",
              }}
            >
              <FaHeartbeat className="text-green-400 text-xs" />
              <span className="text-green-400 text-xs font-bold">AI Active</span>
            </div>

            {/* "Secure" badge — top-left of robot box */}
            <div
              className="absolute -top-4 -left-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full whitespace-nowrap"
              style={{
                background: "rgba(6,182,212,0.1)",
                border: "1px solid rgba(6,182,212,0.25)",
              }}
            >
              <FaShieldAlt className="text-cyan-400 text-xs" />
              <span className="text-cyan-300 text-xs font-bold">Secure</span>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

export default Welcome;
