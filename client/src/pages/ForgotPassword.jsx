import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaHeartbeat, FaLock, FaEnvelope } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

/**
 * ForgotPassword — Password recovery is temporarily disabled.
 * Email verification is not active in the current build.
 * This page will be enabled once email/SMTP is configured.
 */
function ForgotPassword() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "#030711" }}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: [
            "radial-gradient(ellipse 70% 50% at 50% -10%, rgba(6,182,212,0.12) 0%, transparent 60%)",
            "radial-gradient(ellipse 50% 50% at 0% 100%, rgba(139,92,246,0.08) 0%, transparent 50%)",
          ].join(","),
        }}
      />

      {/* Top accent */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, #06b6d4 30%, #8b5cf6 70%, transparent)" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md text-center"
      >
        {/* Card */}
        <div
          className="rounded-3xl p-10"
          style={{
            background: "rgba(10,18,40,0.85)",
            border: "1px solid rgba(6,182,212,0.18)",
            boxShadow: "0 24px 64px rgba(0,0,0,0.4), 0 0 0 1px rgba(6,182,212,0.06)",
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 6px 20px rgba(6,182,212,0.35)" }}
            >
              <FaHeartbeat className="text-white text-lg" />
            </div>
            <span className="font-black text-white text-lg">MediAssist AI</span>
          </div>

          {/* Icon */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6"
            style={{
              background: "rgba(139,92,246,0.1)",
              border: "1px solid rgba(139,92,246,0.25)",
            }}
          >
            <FaLock className="text-violet-400 text-3xl" />
          </motion.div>

          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4"
            style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.25)" }}
          >
            <HiSparkles className="text-violet-400 text-xs" />
            <span className="text-violet-300 text-xs font-semibold">Coming Soon</span>
          </div>

          <h1 className="text-2xl font-black text-white mb-3">
            Password Recovery
          </h1>

          {/* Info box */}
          <div
            className="rounded-2xl p-5 mb-6 text-left"
            style={{
              background: "rgba(6,182,212,0.05)",
              border: "1px solid rgba(6,182,212,0.15)",
            }}
          >
            <div className="flex items-start gap-3">
              <FaEnvelope className="text-cyan-400 flex-shrink-0 mt-0.5 text-sm" />
              <p className="text-slate-400 text-sm leading-relaxed">
                Password recovery is currently unavailable.
                <br /><br />
                Email-based account recovery will be enabled in a future update once the email service is configured.
              </p>
            </div>
          </div>

          {/* Tip */}
          <p className="text-slate-500 text-xs mb-7 leading-relaxed">
            If you forgot your password, please contact the administrator for manual account recovery.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col gap-3">
            <Link
              to="/login"
              className="w-full py-3 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              style={{
                background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                boxShadow: "0 6px 20px rgba(6,182,212,0.3)",
              }}
            >
              Back to Login
            </Link>

            <Link
              to="/register"
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
              style={{
                background: "transparent",
                border: "1px solid rgba(139,92,246,0.28)",
                color: "#a78bfa",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(139,92,246,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              Create New Account
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default ForgotPassword;
