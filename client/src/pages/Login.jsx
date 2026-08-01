import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaHeartbeat,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaRobot,
  FaShieldAlt,
  FaBrain,
  FaPills,
  FaDna,
  FaStethoscope,
  FaHospital,
  FaChartLine,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { MdHealthAndSafety } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

/* ── Floating icon definitions (right panel background) ──────── */
const FLOAT_ICONS = [
  { Icon: FaHeartbeat,    x: "12%",  y: "18%", size: 22, delay: 0,    color: "#ef4444" },
  { Icon: FaBrain,        x: "78%",  y: "12%", size: 20, delay: 0.4,  color: "#8b5cf6" },
  { Icon: FaDna,          x: "88%",  y: "55%", size: 18, delay: 0.8,  color: "#06b6d4" },
  { Icon: FaPills,        x: "8%",   y: "68%", size: 16, delay: 1.2,  color: "#22c55e" },
  { Icon: FaShieldAlt,    x: "55%",  y: "80%", size: 17, delay: 1.6,  color: "#3b82f6" },
  { Icon: FaStethoscope,  x: "30%",  y: "10%", size: 19, delay: 0.2,  color: "#f97316" },
  { Icon: FaHospital,     x: "65%",  y: "28%", size: 15, delay: 1.0,  color: "#06b6d4" },
  { Icon: FaChartLine,    x: "20%",  y: "85%", size: 14, delay: 1.8,  color: "#a855f7" },
  { Icon: MdHealthAndSafety, x: "42%", y: "50%", size: 24, delay: 0.6, color: "#10b981" },
];

/* ── Particle config ─────────────────────────────────────────── */
const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: `${Math.random() * 100}%`,
  y: `${Math.random() * 100}%`,
  size: 1.5 + Math.random() * 2.5,
  delay: Math.random() * 3,
  duration: 4 + Math.random() * 4,
}));

/* ── Framer Motion variants ─────────────────────────────────── */
const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

/* ────────────────────────────────────────────────────────────── */
function Login() {
  const navigate   = useNavigate();
  const { login }  = useAuth();

  /* ── Form state (unchanged from original) ─────────────────── */
  const [form,     setForm]     = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState({});

  /* ── Parallax state ─────────────────────────────────────────── */
  const wrapRef   = useRef(null);
  const [mouse,   setMouse]   = useState({ x: 0, y: 0 });
  const rafRef    = useRef(null);
  const targetRef = useRef({ x: 0, y: 0 });

  const onMouseMove = useCallback((e) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    targetRef.current = {
      x: (e.clientX - rect.left) / rect.width  - 0.5,
      y: (e.clientY - rect.top)  / rect.height - 0.5,
    };
  }, []);

  /* Smooth lerp loop for parallax */
  useEffect(() => {
    let current = { x: 0, y: 0 };
    const loop = () => {
      current.x += (targetRef.current.x - current.x) * 0.06;
      current.y += (targetRef.current.y - current.y) * 0.06;
      setMouse({ x: current.x, y: current.y });
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  /* ── Validation (original logic preserved) ──────────────────── */
  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Invalid email address";
    if (!form.password) errs.password = "Password is required";
    else if (form.password.length < 6) errs.password = "At least 6 characters";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };

  /* ── Submit (original logic preserved) ─────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      const rawName     = form.email.split("@")[0];
      const displayName = rawName
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .trim() || "User";
      const demoUser  = { id: "1", name: displayName, email: form.email, avatar: null };
      const demoToken = "demo-token-123";
      login(demoUser, demoToken);
      toast.success("Welcome back to MediAssist AI!");
      navigate("/dashboard");
    } catch {
      toast.error("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Parallax transform helpers ─────────────────────────────── */
  const parallax = (depth = 1) => ({
    transform: `translate(${mouse.x * depth * 40}px, ${mouse.y * depth * 40}px)`,
    transition: "transform 0.1s linear",
  });

  return (
    <div
      ref={wrapRef}
      onMouseMove={onMouseMove}
      className="min-h-screen flex relative overflow-hidden select-none"
      style={{ background: "transparent" }}
    >
      {/* ── Existing gradient overlay on top of background image ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 90% 70% at 50% -10%, rgba(6,182,212,0.14) 0%, transparent 55%)," +
            "radial-gradient(ellipse 60% 60% at 0% 100%,  rgba(139,92,246,0.1)  0%, transparent 50%)," +
            "radial-gradient(ellipse 50% 50% at 100% 0%,  rgba(59,130,246,0.08) 0%, transparent 50%)",
        }}
      />

      {/* ── Parallax orbs ────────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Orb 1 */}
        <div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 520, height: 520,
            top: "-15%", left: "-10%",
            background: "radial-gradient(circle, rgba(6,182,212,0.15), transparent 70%)",
            ...parallax(0.4),
          }}
        />
        {/* Orb 2 */}
        <div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 420, height: 420,
            bottom: "-10%", right: "-8%",
            background: "radial-gradient(circle, rgba(139,92,246,0.18), transparent 70%)",
            ...parallax(0.6),
          }}
        />
        {/* Orb 3 */}
        <div
          className="absolute rounded-full blur-2xl"
          style={{
            width: 280, height: 280,
            top: "35%", left: "35%",
            background: "radial-gradient(circle, rgba(59,130,246,0.1), transparent 70%)",
            ...parallax(0.2),
          }}
        />
      </div>

      {/* ── Particles ────────────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none">
        {PARTICLES.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: p.x, top: p.y,
              width: p.size, height: p.size,
              background: "rgba(6,182,212,0.5)",
              boxShadow: `0 0 ${p.size * 2}px rgba(6,182,212,0.4)`,
            }}
            animate={{ y: [0, -18, 0], opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════
          LEFT PANEL  — Login Form
      ══════════════════════════════════════════════════════════ */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative z-10 lg:max-w-[520px]">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-md"
        >
          {/* Card */}
          <motion.div
            variants={itemVariants}
            className="rounded-3xl p-8 md:p-10"
            style={{
              background:    "rgba(9,14,30,0.82)",
              backdropFilter: "blur(32px)",
              WebkitBackdropFilter: "blur(32px)",
              border:     "1px solid rgba(6,182,212,0.18)",
              boxShadow:  "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(6,182,212,0.06), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
          >
            {/* ── Logo / Brand ─────────────────────────────── */}
            <motion.div variants={itemVariants} className="text-center mb-8">
              <div className="relative inline-block mb-4">
                <motion.div
                  animate={{ boxShadow: ["0 0 20px rgba(6,182,212,0.4)", "0 0 40px rgba(6,182,212,0.7)", "0 0 20px rgba(6,182,212,0.4)"] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto"
                  style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}
                >
                  <FaHeartbeat className="text-white" />
                </motion.div>
                {/* Sparkle badge */}
                <div
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, #f97316, #ef4444)" }}
                >
                  <HiSparkles className="text-white text-xs" />
                </div>
              </div>

              <h1 className="text-2xl font-black text-white mb-1">
                Welcome back to{" "}
                <span style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  MediAssist
                </span>
              </h1>
              <p className="text-slate-400 text-sm">Sign in to your AI-powered health dashboard</p>

              {/* Trust badges */}
              <div className="flex items-center justify-center gap-3 mt-4">
                {[
                  { icon: <FaShieldAlt />, text: "HIPAA Secure" },
                  { icon: <FaRobot />,     text: "AI Powered" },
                ].map(({ icon, text }) => (
                  <div
                    key={text}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full"
                    style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.2)" }}
                  >
                    <span className="text-cyan-400 text-xs">{icon}</span>
                    <span className="text-cyan-300 text-xs font-medium">{text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* ── Form ──────────────────────────────────────── */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>

              {/* Email */}
              <motion.div variants={itemVariants}>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Email Address
                </label>
                <div className="relative group">
                  <FaEnvelope
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none transition-colors group-focus-within:text-cyan-400"
                    style={{ zIndex: 1 }}
                  />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full py-3.5 pr-4 rounded-xl text-sm text-white placeholder-slate-600 transition-all duration-200"
                    style={{
                      paddingLeft: "2.75rem",
                      background: "rgba(15,23,42,0.9)",
                      border: errors.email ? "1px solid #ef4444" : "1px solid rgba(30,58,138,0.5)",
                      outline: "none",
                    }}
                    onFocus={(e) => {
                      if (!errors.email) {
                        e.target.style.borderColor = "#06b6d4";
                        e.target.style.boxShadow   = "0 0 0 3px rgba(6,182,212,0.12)";
                      }
                    }}
                    onBlur={(e) => {
                      if (!errors.email) {
                        e.target.style.borderColor = "rgba(30,58,138,0.5)";
                        e.target.style.boxShadow   = "none";
                      }
                    }}
                  />
                </div>
                <AnimatePresence>
                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-400 text-xs mt-1.5"
                    >
                      {errors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Password */}
              <motion.div variants={itemVariants}>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Password
                </label>
                <div className="relative group">
                  <FaLock
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none transition-colors group-focus-within:text-cyan-400"
                    style={{ zIndex: 1 }}
                  />
                  <input
                    id="login-password"
                    type={showPass ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full py-3.5 pr-12 rounded-xl text-sm text-white placeholder-slate-600 transition-all duration-200"
                    style={{
                      paddingLeft: "2.75rem",
                      background: "rgba(15,23,42,0.9)",
                      border: errors.password ? "1px solid #ef4444" : "1px solid rgba(30,58,138,0.5)",
                      outline: "none",
                    }}
                    onFocus={(e) => {
                      if (!errors.password) {
                        e.target.style.borderColor = "#06b6d4";
                        e.target.style.boxShadow   = "0 0 0 3px rgba(6,182,212,0.12)";
                      }
                    }}
                    onBlur={(e) => {
                      if (!errors.password) {
                        e.target.style.borderColor = "rgba(30,58,138,0.5)";
                        e.target.style.boxShadow   = "none";
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                    style={{ zIndex: 1 }}
                  >
                    {showPass ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                <AnimatePresence>
                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-400 text-xs mt-1.5"
                    >
                      {errors.password}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Forgot */}
              <motion.div variants={itemVariants} className="text-right">
                <a href="#" className="text-cyan-400 text-xs hover:text-cyan-300 transition-colors">
                  Forgot password?
                </a>
              </motion.div>

              {/* Submit */}
              <motion.div variants={itemVariants}>
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={!loading ? { scale: 1.02 } : {}}
                  whileTap={!loading  ? { scale: 0.98 } : {}}
                  className="w-full py-4 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 disabled:opacity-70 relative overflow-hidden"
                  style={{
                    background: loading
                      ? "rgba(6,182,212,0.5)"
                      : "linear-gradient(135deg, #06b6d4, #3b82f6)",
                    boxShadow: loading ? "none" : "0 8px 30px rgba(6,182,212,0.35), inset 0 1px 0 rgba(255,255,255,0.1)",
                    transition: "all 0.25s ease",
                  }}
                >
                  {/* Shimmer overlay */}
                  {!loading && (
                    <motion.div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.12) 50%, transparent 65%)",
                        backgroundSize: "200% 100%",
                      }}
                      animate={{ backgroundPosition: ["200% 0", "-200% 0"] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <FaRobot />
                      Sign In to MediAssist
                    </>
                  )}
                </motion.button>
              </motion.div>
            </form>

            {/* Divider */}
            <motion.div variants={itemVariants} className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
              <span className="text-slate-600 text-xs">or</span>
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
            </motion.div>

            {/* Register link */}
            <motion.p variants={itemVariants} className="text-center text-slate-400 text-sm">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold transition-colors hover:underline"
                style={{ color: "#06b6d4" }}
              >
                Create Account
              </Link>
            </motion.p>
          </motion.div>

          {/* Admin link */}
          <motion.p
            variants={itemVariants}
            className="text-center text-slate-600 text-xs mt-4"
          >
            Admin?{" "}
            <Link to="/admin/login" className="text-slate-500 hover:text-cyan-400 transition-colors">
              Admin Panel →
            </Link>
          </motion.p>
        </motion.div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          RIGHT PANEL  — Visual (hidden on mobile)
      ══════════════════════════════════════════════════════════ */}
      <div
        className="hidden lg:flex flex-1 relative overflow-hidden items-center justify-center"
        style={{
          background:
            "linear-gradient(135deg, rgba(6,182,212,0.06) 0%, rgba(59,130,246,0.08) 50%, rgba(139,92,246,0.06) 100%)",
          borderLeft: "1px solid rgba(6,182,212,0.1)",
        }}
      >
        {/* Inner glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(6,182,212,0.1) 0%, transparent 60%)",
            ...parallax(0.3),
          }}
        />

        {/* Floating medical icons */}
        {FLOAT_ICONS.map(({ Icon, x, y, size, delay, color }, i) => (
          <motion.div
            key={i}
            className="absolute flex items-center justify-center rounded-2xl"
            style={{
              left: x, top: y,
              width: size * 2.4,
              height: size * 2.4,
              background: `${color}18`,
              border: `1px solid ${color}30`,
              boxShadow: `0 4px 16px ${color}20`,
              ...parallax(0.15 + i * 0.05),
            }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.5, duration: 0.5 }}
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut", delay }}
            >
              <Icon style={{ color, fontSize: size }} />
            </motion.div>
          </motion.div>
        ))}

        {/* Central hero content */}
        <div className="relative z-10 text-center px-12 max-w-lg" style={parallax(0.08)}>
          {/* Glow ring */}
          <div className="relative inline-block mb-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-32 h-32 rounded-full"
              style={{
                background: "conic-gradient(from 0deg, #06b6d4, #3b82f6, #8b5cf6, #06b6d4)",
                padding: "3px",
              }}
            >
              <div
                className="w-full h-full rounded-full flex items-center justify-center"
                style={{ background: "#020817" }}
              >
                <FaHeartbeat className="text-5xl" style={{ color: "#06b6d4" }} />
              </div>
            </motion.div>
            {/* Pulse rings */}
            {[1, 2, 3].map((n) => (
              <motion.div
                key={n}
                className="absolute inset-0 rounded-full border"
                style={{ borderColor: "rgba(6,182,212,0.3)" }}
                animate={{ scale: [1, 1.5 + n * 0.3], opacity: [0.5, 0] }}
                transition={{ duration: 2, delay: n * 0.5, repeat: Infinity, ease: "easeOut" }}
              />
            ))}
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-4xl font-black text-white mb-4 leading-tight"
          >
            Your AI Health{" "}
            <span style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Companion
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
            className="text-slate-400 text-base leading-relaxed mb-8"
          >
            Analyze symptoms, track medications, book appointments, and get AI-powered insights — all in one secure platform.
          </motion.p>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="flex flex-wrap justify-center gap-2"
          >
            {[
              "🤖 AI Diagnostics",
              "💊 Medicine Tracker",
              "🏥 Hospital Finder",
              "📋 Health Reports",
              "🚨 Emergency SOS",
              "📅 Appointments",
            ].map((tag) => (
              <span
                key={tag}
                className="px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{
                  background: "rgba(6,182,212,0.1)",
                  border:     "1px solid rgba(6,182,212,0.2)",
                  color:      "#7dd3fc",
                }}
              >
                {tag}
              </span>
            ))}
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="flex justify-center gap-8 mt-10 pt-8"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
          >
            {[
              { value: "500K+",  label: "Users" },
              { value: "98%",    label: "AI Accuracy" },
              { value: "24/7",   label: "Availability" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <p
                  className="text-2xl font-black"
                  style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
                >
                  {value}
                </p>
                <p className="text-slate-500 text-xs mt-0.5">{label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Login;
