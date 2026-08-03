/**
 * VerifyEmail.jsx — Standalone email verification page
 *
 * Route: /verify-email?email=user@example.com
 *
 * Used when:
 *  - User navigates directly to this URL (e.g. from an email link)
 *  - User is redirected here after attempting to log in without verifying
 *
 * Design: matches MediAssist-AI premium dark aesthetic
 */
import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaHeartbeat, FaEnvelope, FaCheckCircle, FaRedo,
  FaShieldAlt, FaArrowLeft,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const RESEND_COOLDOWN = 60; // seconds

function VerifyEmail() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const emailFromUrl = searchParams.get("email") || "";

  const { verifyEmail, resendOTP } = useAuth();

  const [digits, setDigits]   = useState(["", "", "", "", "", ""]);
  const [loading, setLoading]  = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [verified, setVerified] = useState(false);
  const [error, setError]      = useState("");

  const inputRefs = useRef([]);

  // Start cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  // Redirect if no email provided
  useEffect(() => {
    if (!emailFromUrl) {
      toast.error("Invalid verification link.");
      navigate("/register", { replace: true });
    }
  }, [emailFromUrl, navigate]);

  /* ── Digit input handlers ────────────────────────────────────── */
  const handleDigitChange = (idx, value) => {
    // Only allow single digit
    const v = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = v;
    setDigits(next);
    setError("");

    // Auto-advance
    if (v && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }

    // Auto-submit when all 6 filled
    if (v && idx === 5 && next.every((d) => d !== "")) {
      handleVerify(next.join(""));
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && idx > 0) inputRefs.current[idx - 1]?.focus();
    if (e.key === "ArrowRight" && idx < 5) inputRefs.current[idx + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = [...digits];
    for (let i = 0; i < 6; i++) next[i] = pasted[i] || "";
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
    if (pasted.length === 6) handleVerify(pasted);
  };

  /* ── Verify handler ───────────────────────────────────────── */
  const handleVerify = async (code) => {
    const otp = code || digits.join("");
    if (otp.length < 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }
    setLoading(true);
    setError("");

    const result = await verifyEmail(emailFromUrl, otp);
    setLoading(false);

    if (result.success) {
      setVerified(true);
      toast.success("Email verified successfully! Welcome to MediAssist AI");
      setTimeout(() => navigate("/dashboard", { replace: true }), 2000);
    } else {
      setError(result.error || "Verification failed.");
      if (result.expired || result.maxAttempts) {
        setDigits(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      }
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    const result = await resendOTP(emailFromUrl);
    setResending(false);
    if (result.success) {
      toast.success(result.message || "New verification code sent. Check your inbox.", { duration: 5000 });
      setDigits(["", "", "", "", "", ""]);
      setError("");
      setCooldown(RESEND_COOLDOWN);
      inputRefs.current[0]?.focus();
    } else {
      if (result.secondsLeft) setCooldown(result.secondsLeft);
      toast.error(result.error || "Failed to resend code.");
    }
  };

  const maskedEmail = emailFromUrl
    ? emailFromUrl.replace(/(.{2}).+(@.+)/, "$1***$2")
    : "";

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: "#030711" }}
    >
      {/* Background gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(6,182,212,0.18) 0%, transparent 55%)," +
            "radial-gradient(ellipse 50% 50% at 0% 100%, rgba(139,92,246,0.12) 0%, transparent 50%)",
        }}
      />

      {/* Floating orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[
          { w: 480, h: 480, t: "-15%", l: "-10%", c: "rgba(6,182,212,0.1)" },
          { w: 380, h: 380, b: "-10%", r: "-8%",  c: "rgba(139,92,246,0.12)" },
        ].map((orb, i) => (
          <div
            key={i}
            className="absolute rounded-full blur-3xl"
            style={{ width: orb.w, height: orb.h, top: orb.t, left: orb.l, bottom: orb.b, right: orb.r, background: `radial-gradient(circle, ${orb.c}, transparent 70%)` }}
          />
        ))}
      </div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="relative w-full max-w-md"
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 4px 20px rgba(6,182,212,0.4)" }}
          >
            <FaHeartbeat className="text-white text-lg" />
          </div>
          <div>
            <p className="text-white font-black text-lg leading-none">MediAssist AI</p>
            <p className="text-cyan-400 text-xs font-semibold">Email Verification</p>
          </div>
        </div>

        <div
          className="rounded-3xl p-8 relative"
          style={{
            background: "rgba(9,14,30,0.92)",
            border: "1px solid rgba(6,182,212,0.18)",
            boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(6,182,212,0.06)",
            backdropFilter: "blur(20px)",
          }}
        >
          <AnimatePresence mode="wait">
            {verified ? (
              /* ── Success State ── */
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-4"
              >
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5"
                  style={{ background: "rgba(34,197,94,0.15)", border: "2px solid rgba(34,197,94,0.4)" }}
                >
                  <FaCheckCircle className="text-green-400 text-4xl" />
                </div>
                <h2 className="text-white font-black text-2xl mb-2">Email Verified!</h2>
                <p className="text-slate-400 text-sm mb-6">
                  Your account is active. Redirecting to your dashboard...
                </p>
                <div className="flex justify-center gap-1">
                  {[0,1,2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 rounded-full bg-cyan-400"
                      animate={{ scale: [1, 1.4, 1] }}
                      transition={{ duration: 0.8, delay: i * 0.15, repeat: Infinity }}
                    />
                  ))}
                </div>
              </motion.div>
            ) : (
              /* ── OTP Entry State ── */
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {/* Header */}
                <div className="text-center mb-6">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.25)" }}
                  >
                    <FaEnvelope className="text-cyan-400 text-2xl" />
                  </div>
                  <h2 className="text-white font-black text-xl mb-1">Verify your email</h2>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Enter the 6-digit verification code sent to
                  </p>
                  <p className="text-cyan-300 font-semibold text-sm mt-1">{maskedEmail}</p>
                </div>

                {/* Info banner */}
                <div
                  className="flex items-start gap-2 p-3 rounded-xl mb-6"
                  style={{ background: "rgba(6,182,212,0.07)", border: "1px solid rgba(6,182,212,0.18)" }}
                >
                  <FaEnvelope className="text-cyan-400 flex-shrink-0 mt-0.5" />
                  <p className="text-slate-400 text-xs leading-relaxed">
                    We've sent a <span className="text-cyan-300 font-semibold">6-digit verification code</span> to your
                    email. Check your inbox and spam folder.
                    The code expires in <span className="text-cyan-300 font-semibold">10 minutes</span>.
                  </p>
                </div>

                {/* 6-digit OTP input */}
                <div className="flex gap-3 justify-center mb-2" onPaste={handlePaste}>
                  {digits.map((d, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (inputRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      className="w-12 h-14 text-center text-xl font-black rounded-xl transition-all duration-200 outline-none"
                      style={{
                        background: "rgba(15,23,42,0.9)",
                        border: `2px solid ${error ? "rgba(239,68,68,0.5)" : d ? "rgba(6,182,212,0.6)" : "rgba(255,255,255,0.08)"}`,
                        color: "#f1f5f9",
                        boxShadow: d ? "0 0 0 2px rgba(6,182,212,0.15)" : "none",
                        caretColor: "#06b6d4",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "rgba(6,182,212,0.8)";
                        e.target.style.boxShadow   = "0 0 0 3px rgba(6,182,212,0.15)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = d ? "rgba(6,182,212,0.6)" : "rgba(255,255,255,0.08)";
                        e.target.style.boxShadow   = d ? "0 0 0 2px rgba(6,182,212,0.1)" : "none";
                      }}
                    />
                  ))}
                </div>

                {/* Error message */}
                <AnimatePresence>
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-center text-red-400 text-xs mb-4 mt-1"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* Verify button */}
                <motion.button
                  onClick={() => handleVerify()}
                  disabled={loading || digits.join("").length < 6}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full py-3.5 rounded-xl text-sm font-bold text-white mt-5 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                    boxShadow: "0 4px 20px rgba(6,182,212,0.35)",
                  }}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Verifying…
                    </>
                  ) : (
                    <>
                      <FaShieldAlt />
                      Verify Email
                    </>
                  )}
                </motion.button>

                {/* Resend */}
                <div className="text-center mt-5">
                  {cooldown > 0 ? (
                    <p className="text-slate-500 text-xs">
                      Resend available in <span className="text-cyan-400 font-semibold">{cooldown}s</span>
                    </p>
                  ) : (
                    <button
                      onClick={handleResend}
                      disabled={resending}
                      className="flex items-center gap-1.5 mx-auto text-xs font-semibold transition-colors"
                      style={{ color: resending ? "#475569" : "#06b6d4" }}
                    >
                      {resending
                        ? <div className="w-3 h-3 border border-cyan-400/40 border-t-cyan-400 rounded-full animate-spin" />
                        : <FaRedo className="text-xs" />
                      }
                      {resending ? "Sending…" : "Resend verification code"}
                    </button>
                  )}
                </div>

                {/* Back link */}
                <div className="text-center mt-6 pt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    <FaArrowLeft className="text-xs" />
                    Back to Login
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

export default VerifyEmail;
