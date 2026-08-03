import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaHeartbeat, FaEnvelope, FaLock, FaEye, FaEyeSlash,
  FaRobot, FaShieldAlt, FaBrain, FaPills, FaDna,
  FaStethoscope, FaHospital, FaChartLine,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { MdHealthAndSafety } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import { validateEmail } from "../utils/emailValidation";
import toast from "react-hot-toast";

const FLOAT_ICONS = [
  { Icon: FaHeartbeat,       x: "12%", y: "18%", size: 22, delay: 0,   color: "#ef4444" },
  { Icon: FaBrain,           x: "78%", y: "12%", size: 20, delay: 0.4, color: "#8b5cf6" },
  { Icon: FaDna,             x: "88%", y: "55%", size: 18, delay: 0.8, color: "#06b6d4" },
  { Icon: FaPills,           x: "8%",  y: "68%", size: 16, delay: 1.2, color: "#22c55e" },
  { Icon: FaShieldAlt,       x: "55%", y: "80%", size: 17, delay: 1.6, color: "#3b82f6" },
  { Icon: FaStethoscope,     x: "30%", y: "10%", size: 19, delay: 0.2, color: "#f97316" },
  { Icon: FaHospital,        x: "65%", y: "28%", size: 15, delay: 1.0, color: "#06b6d4" },
  { Icon: FaChartLine,       x: "20%", y: "85%", size: 14, delay: 1.8, color: "#a855f7" },
  { Icon: MdHealthAndSafety, x: "42%", y: "50%", size: 24, delay: 0.6, color: "#10b981" },
];

const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: `${(Math.sin(i * 1.7) * 0.5 + 0.5) * 100}%`,
  y: `${(Math.cos(i * 2.3) * 0.5 + 0.5) * 100}%`,
  size: 1.5 + (i % 3) * 0.8,
  delay: (i % 4) * 0.7,
  duration: 4 + (i % 4),
}));

const FEATURE_TAGS = [
  "AI Diagnostics", "Medicine Tracker", "Hospital Finder",
  "Health Reports", "Emergency SOS", "Appointments",
];

const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

function Login() {
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [form,     setForm]     = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState({});

  const wrapRef   = useRef(null);
  const rafRef    = useRef(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const [mouse,   setMouse]   = useState({ x: 0, y: 0 });

  const onMouseMove = useCallback((e) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    targetRef.current = {
      x: (e.clientX - rect.left) / rect.width  - 0.5,
      y: (e.clientY - rect.top)  / rect.height - 0.5,
    };
  }, []);

  useEffect(() => {
    let cur = { x: 0, y: 0 };
    const loop = () => {
      cur.x += (targetRef.current.x - cur.x) * 0.06;
      cur.y += (targetRef.current.y - cur.y) * 0.06;
      setMouse({ x: cur.x, y: cur.y });
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const parallax = (depth = 1) => ({
    transform: `translate(${mouse.x * depth * 40}px, ${mouse.y * depth * 40}px)`,
    transition: "transform 0.1s linear",
  });

  const validate = () => {
    const errs = {};
    if (!form.email) {
      errs.email = "Email address is required.";
    } else {
      const check = validateEmail(form.email);
      if (!check.valid) errs.email = check.error;
    }
    if (!form.password) errs.password = "Password is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const result = await login(form.email, form.password);
    setLoading(false);

    if (result.success) {
      toast.success("Welcome back to MediAssist AI!");
      navigate("/dashboard", { replace: true });
      return;
    }
    if (result.notFound) {
      setErrors({ email: result.error });
      return;
    }
    setErrors({ password: result.error || "Incorrect email or password." });
  };

  const inputStyle = (hasErr) => ({
    width: "100%",
    background: "rgba(8,14,32,0.85)",
    border: `1px solid ${hasErr ? "#ef4444" : "rgba(6,182,212,0.2)"}`,
    borderRadius: "0.75rem",
    padding: "0.85rem 1rem",
    fontSize: "0.875rem",
    color: "#f1f5f9",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  });

  return (
    <div
      ref={wrapRef}
      onMouseMove={onMouseMove}
      className="min-h-screen flex relative overflow-hidden select-none"
      style={{ background: "transparent" }}
    >
      {/* Gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: [
            "radial-gradient(ellipse 90% 70% at 50% -10%, rgba(6,182,212,0.14) 0%, transparent 55%)",
            "radial-gradient(ellipse 60% 60% at 0% 100%, rgba(139,92,246,0.10) 0%, transparent 50%)",
            "radial-gradient(ellipse 50% 50% at 100% 0%, rgba(59,130,246,0.08) 0%, transparent 50%)",
          ].join(","),
        }}
      />

      {/* Parallax orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute rounded-full blur-3xl" style={{ width: 520, height: 520, top: "-15%", left: "-10%", background: "radial-gradient(circle, rgba(6,182,212,0.15), transparent 70%)", ...parallax(0.4) }} />
        <div className="absolute rounded-full blur-3xl" style={{ width: 420, height: 420, bottom: "-10%", right: "-8%",  background: "radial-gradient(circle, rgba(139,92,246,0.18), transparent 70%)", ...parallax(0.6) }} />
        <div className="absolute rounded-full blur-2xl"  style={{ width: 300, height: 300, top: "40%",   left: "35%",    background: "radial-gradient(circle, rgba(59,130,246,0.10), transparent 70%)", ...parallax(0.2) }} />
      </div>

      {/* Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {PARTICLES.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full"
            style={{ left: p.x, top: p.y, width: p.size, height: p.size, background: "rgba(6,182,212,0.4)" }}
            animate={{ y: [0, -20, 0], opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(90deg, transparent, #06b6d4 30%, #8b5cf6 70%, transparent)" }} />

      {/* ---- LEFT PANEL: Form ---- */}
      <div className="flex flex-col justify-center w-full lg:w-[480px] flex-shrink-0 px-6 lg:px-12 py-10 relative z-10">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="max-w-sm mx-auto w-full">

          {/* Logo */}
          <motion.div variants={itemVariants} className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 8px 28px rgba(6,182,212,0.4)" }}>
              <FaHeartbeat className="text-white" />
            </div>
            <div>
              <p className="font-black text-white text-lg leading-tight">MediAssist AI</p>
              <p className="text-xs font-semibold" style={{ color: "#06b6d4" }}>Smart Healthcare Platform</p>
            </div>
          </motion.div>

          {/* Heading */}
          <motion.div variants={itemVariants} className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-3"
              style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.25)" }}>
              <HiSparkles className="text-cyan-400 text-xs" />
              <span className="text-cyan-300 text-xs font-semibold">Secure Login</span>
            </div>
            <h1 className="text-3xl font-black text-white mb-1">Welcome Back</h1>
            <p className="text-sm" style={{ color: "#64748b" }}>Sign in to your MediAssist AI account</p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>

            {/* Email field */}
            <motion.div variants={itemVariants}>
              <label className="block text-xs font-bold mb-1.5" style={{ color: "#cbd5e1" }}>
                Email Address <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs pointer-events-none" />
                <input
                  id="login-email" name="email" type="email" autoComplete="email"
                  value={form.email} onChange={handleChange} placeholder="you@example.com"
                  style={{ ...inputStyle(!!errors.email), paddingLeft: "2.5rem" }}
                  onFocus={(e) => { e.target.style.borderColor = "#06b6d4"; e.target.style.boxShadow = "0 0 0 3px rgba(6,182,212,0.15)"; }}
                  onBlur={(e)  => { e.target.style.borderColor = errors.email ? "#ef4444" : "rgba(6,182,212,0.2)"; e.target.style.boxShadow = "none"; }}
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </motion.div>

            {/* Password field */}
            <motion.div variants={itemVariants}>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold" style={{ color: "#cbd5e1" }}>
                  Password <span className="text-red-400">*</span>
                </label>
                <Link to="/forgot-password" className="text-xs hover:underline" style={{ color: "#06b6d4" }}>
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs pointer-events-none" />
                <input
                  id="login-password" name="password" type={showPass ? "text" : "password"} autoComplete="current-password"
                  value={form.password} onChange={handleChange} placeholder="Enter your password"
                  style={{ ...inputStyle(!!errors.password), paddingLeft: "2.5rem", paddingRight: "2.75rem" }}
                  onFocus={(e) => { e.target.style.borderColor = "#06b6d4"; e.target.style.boxShadow = "0 0 0 3px rgba(6,182,212,0.15)"; }}
                  onBlur={(e)  => { e.target.style.borderColor = errors.password ? "#ef4444" : "rgba(6,182,212,0.2)"; e.target.style.boxShadow = "none"; }}
                />
                <button type="button" onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPass ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </motion.div>

            {/* Submit button */}
            <motion.div variants={itemVariants}>
              <motion.button
                type="submit" disabled={loading}
                whileHover={!loading ? { scale: 1.02 } : {}}
                whileTap={!loading  ? { scale: 0.98 } : {}}
                className="relative w-full py-3.5 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: loading ? "rgba(6,182,212,0.5)" : "linear-gradient(135deg, #06b6d4, #3b82f6)",
                  boxShadow:  loading ? "none" : "0 8px 30px rgba(6,182,212,0.35)",
                  transition: "all 0.25s ease",
                }}
              >
                {!loading && (
                  <motion.div className="absolute inset-0 pointer-events-none"
                    style={{ background: "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.12) 50%, transparent 65%)", backgroundSize: "200% 100%" }}
                    animate={{ backgroundPosition: ["200% 0", "-200% 0"] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                  />
                )}
                {loading
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</>
                  : <><FaRobot /> Sign In to MediAssist</>}
              </motion.button>
            </motion.div>
          </form>

          {/* Divider */}
          <motion.div variants={itemVariants} className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
            <span className="text-slate-600 text-xs">or</span>
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
          </motion.div>

          <motion.p variants={itemVariants} className="text-center text-slate-400 text-sm">
            {"Don't have an account? "}
            <Link to="/register" className="font-semibold hover:underline" style={{ color: "#06b6d4" }}>
              Create Account
            </Link>
          </motion.p>

          <motion.p variants={itemVariants} className="text-center text-slate-600 text-xs mt-4">
            {"Admin? "}
            <Link to="/admin/login" className="text-slate-500 hover:text-cyan-400 transition-colors">
              Admin Panel &rarr;
            </Link>
          </motion.p>
        </motion.div>
      </div>

      {/* ---- RIGHT PANEL: Visual ---- */}
      <div
        className="hidden lg:flex flex-1 relative overflow-hidden items-center justify-center"
        style={{
          background: "linear-gradient(135deg, rgba(6,182,212,0.06) 0%, rgba(59,130,246,0.08) 50%, rgba(139,92,246,0.06) 100%)",
          borderLeft: "1px solid rgba(6,182,212,0.1)",
        }}
      >
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(6,182,212,0.1) 0%, transparent 60%)", ...parallax(0.3) }} />

        {FLOAT_ICONS.map(({ Icon, x, y, size, delay, color }, i) => (
          <motion.div key={i} className="absolute flex items-center justify-center rounded-2xl"
            style={{ left: x, top: y, width: size * 2.4, height: size * 2.4, background: `${color}18`, border: `1px solid ${color}30`, boxShadow: `0 4px 16px ${color}20`, ...parallax(0.15 + i * 0.05) }}
            initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.5, duration: 0.5 }}>
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut", delay }}>
              <Icon style={{ color, fontSize: size }} />
            </motion.div>
          </motion.div>
        ))}

        <div className="relative z-10 text-center px-12 max-w-lg" style={parallax(0.08)}>
          <div className="relative inline-block mb-8">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-32 h-32 rounded-full"
              style={{ background: "conic-gradient(from 0deg, #06b6d4, #3b82f6, #8b5cf6, #06b6d4)", padding: "3px" }}>
              <div className="w-full h-full rounded-full flex items-center justify-center" style={{ background: "#020817" }}>
                <FaHeartbeat className="text-5xl" style={{ color: "#06b6d4" }} />
              </div>
            </motion.div>
            {[1, 2, 3].map((n) => (
              <motion.div key={n} className="absolute inset-0 rounded-full border"
                style={{ borderColor: "rgba(6,182,212,0.3)" }}
                animate={{ scale: [1, 1.5 + n * 0.3], opacity: [0.5, 0] }}
                transition={{ duration: 2, delay: n * 0.5, repeat: Infinity, ease: "easeOut" }} />
            ))}
          </div>

          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="text-4xl font-black text-white mb-4 leading-tight">
            Your AI Health{" "}
            <span style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Companion
            </span>
          </motion.h2>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}
            className="text-slate-400 text-base leading-relaxed mb-8">
            Analyze symptoms, track medications, book appointments, and get AI-powered insights — all in one secure platform.
          </motion.p>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
            className="flex flex-wrap justify-center gap-2">
            {FEATURE_TAGS.map((tag) => (
              <span key={tag} className="px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.2)", color: "#67e8f9" }}>
                {tag}
              </span>
            ))}
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
            className="flex justify-center gap-6 mt-10 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><FaShieldAlt className="text-cyan-500" /> HIPAA Compliant</span>
            <span className="flex items-center gap-1.5"><FaShieldAlt className="text-cyan-500" /> AES-256 Encrypted</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Login;
