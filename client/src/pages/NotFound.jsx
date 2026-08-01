import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaHeartbeat, FaHome, FaArrowLeft } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import PageBackground from "../components/PageBackground";

/* Floating particles for the 404 page */
const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: `${(i * 5.3 + 3) % 96}%`,
  top:  `${(i * 7.7 + 5) % 90}%`,
  size: 1.5 + (i % 3),
  delay: (i * 0.35).toFixed(2),
  dur:   (3 + (i % 4) * 0.8).toFixed(1),
}));

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden">
      {/* Background */}
      <PageBackground scope="user" />

      {/* Floating particles */}
      <div className="fixed inset-0 pointer-events-none z-10" aria-hidden>
        {PARTICLES.map(p => (
          <div
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: p.left, top: p.top,
              width: p.size, height: p.size,
              background: "rgba(6,182,212,0.5)",
              animation: `bgParticleFloat ${p.dur}s ${p.delay}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-20 text-center max-w-lg"
      >
        {/* Logo badge */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-3xl"
          style={{
            background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
            boxShadow: "0 10px 40px rgba(6,182,212,0.45)",
          }}
        >
          <FaHeartbeat className="text-white" />
        </motion.div>

        {/* Glowing tag */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
          style={{
            background: "rgba(6,182,212,0.08)",
            border: "1px solid rgba(6,182,212,0.25)",
          }}
        >
          <HiSparkles className="text-cyan-400 text-xs" />
          <span className="text-cyan-300 text-xs font-semibold tracking-wide">MediAssist AI</span>
        </motion.div>

        {/* 404 number */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25 }}
          className="text-8xl font-black mb-3 leading-none"
          style={{
            background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 0 30px rgba(6,182,212,0.4))",
          }}
        >
          404
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-3xl p-8 mb-8"
          style={{
            background: "rgba(10,16,32,0.8)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(6,182,212,0.15)",
            boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
          }}
        >
          <h1 className="text-white font-black text-2xl mb-3">Page Not Found</h1>
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            The page you're looking for doesn't exist or has been moved.
            Let's get you back to your health dashboard.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white text-sm transition-all hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                boxShadow: "0 6px 20px rgba(6,182,212,0.35)",
              }}
            >
              <FaHome /> Go to Dashboard
            </Link>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all hover:scale-105"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(6,182,212,0.2)",
                color: "#94a3b8",
              }}
              onMouseEnter={e => { e.currentTarget.style.color = "#ffffff"; e.currentTarget.style.borderColor = "rgba(6,182,212,0.4)"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.borderColor = "rgba(6,182,212,0.2)"; }}
            >
              <FaArrowLeft /> Go Back
            </button>
          </div>
        </motion.div>

        {/* Quick links */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-wrap justify-center gap-3 text-xs"
        >
          {[
            { label: "Home", to: "/" },
            { label: "Login", to: "/login" },
            { label: "Symptom Checker", to: "/symptom-checker" },
            { label: "Find Hospitals", to: "/hospitals" },
          ].map(link => (
            <Link
              key={link.to}
              to={link.to}
              className="px-3 py-1.5 rounded-lg font-semibold transition-all hover:scale-105"
              style={{
                background: "rgba(6,182,212,0.08)",
                border: "1px solid rgba(6,182,212,0.18)",
                color: "#67e8f9",
              }}
            >
              {link.label}
            </Link>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}

export default NotFound;
