/**
 * Register.jsx — Premium MediAssist-AI Sign-Up Page
 *
 * Background: photo-1581091226825 (Unsplash) — futuristic AI healthcare
 * data visualization with holographic blue interface.
 * EXCLUSIVE to this page — not used anywhere else in the project.
 *
 * Features:
 *  - Self-managed background (preloaded, parallax on desktop)
 *  - Animated AI network SVG overlay
 *  - 32 floating medical particles
 *  - Mouse-reactive glow orbs
 *  - Horizontal AI scan line
 *  - Premium two-panel layout (preserved exactly)
 *  - Full form functionality preserved
 */
import { useState, useEffect, useRef, memo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  FaHeartbeat, FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash,
  FaRobot, FaCheckCircle, FaShieldAlt, FaBrain, FaDna,
  FaStethoscope, FaPills, FaHospital, FaChartLine,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { MdHealthAndSafety } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import { validateEmail, getPasswordStrength, validatePasswordStrength } from "../utils/emailValidation";
import toast from "react-hot-toast";

/* ═══════════════════════════════════════════════════════════════════
   BACKGROUND CONFIG — photo-1581091226825 is EXCLUSIVE to this page.
   It does NOT appear anywhere else in backgrounds.js, Hero.jsx,
   AdminMedia.jsx seed data, or any other file in the project.
══════════════════════════════════════════════════════════════════ */
const REG_BG =
  "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1920&q=85&fit=crop&auto=format";

/* ── CSS once injector ────────────────────────────────────────── */
let _injected = false;
function injectRegStyles() {
  if (_injected || typeof document === "undefined") return;
  _injected = true;
  const s = document.createElement("style");
  s.textContent = `
    @keyframes regParticle {
      0%,100% { transform:translateY(0) scale(1); opacity:0.5; }
      50%      { transform:translateY(-20px) scale(1.2); opacity:1; }
    }
    @keyframes regGlow {
      0%,100% { opacity:0.07; transform:scale(1); }
      50%      { opacity:0.16; transform:scale(1.14); }
    }
    @keyframes regBgIn {
      from { opacity:0; transform:scale(1.07); }
      to   { opacity:1; transform:scale(1.03); }
    }
    @keyframes regNetDash {
      to { stroke-dashoffset: -280; }
    }
    @keyframes regScan {
      0%   { transform:translateY(-5%); opacity:0; }
      8%   { opacity:1; }
      92%  { opacity:1; }
      100% { transform:translateY(1800px); opacity:0; }
    }
    @keyframes regFadeIn {
      from { opacity:0; transform:translateY(20px); }
      to   { opacity:1; transform:translateY(0); }
    }
  `;
  document.head.appendChild(s);
}

/* ── Floating icons on left panel ─────────────────────────────── */
const FLOAT_ICONS = [
  { Icon: FaHeartbeat,       x: "8%",  y: "15%", size: 22, delay: 0,   color: "#ef4444" },
  { Icon: FaBrain,           x: "80%", y: "10%", size: 20, delay: 0.5, color: "#8b5cf6" },
  { Icon: FaDna,             x: "88%", y: "58%", size: 18, delay: 0.9, color: "#06b6d4" },
  { Icon: FaPills,           x: "6%",  y: "70%", size: 16, delay: 1.3, color: "#22c55e" },
  { Icon: FaShieldAlt,       x: "52%", y: "82%", size: 17, delay: 1.7, color: "#3b82f6" },
  { Icon: FaStethoscope,     x: "28%", y: "8%",  size: 19, delay: 0.3, color: "#f97316" },
  { Icon: FaHospital,        x: "65%", y: "25%", size: 15, delay: 1.1, color: "#06b6d4" },
  { Icon: FaChartLine,       x: "18%", y: "88%", size: 14, delay: 1.9, color: "#a855f7" },
  { Icon: MdHealthAndSafety, x: "40%", y: "48%", size: 24, delay: 0.7, color: "#10b981" },
];

/* ── Deterministic particles (no Math.random in render) ────────── */
const PARTICLES = Array.from({ length: 32 }, (_, i) => ({
  left:  `${(i * 3.1 + 2.7) % 100}%`,
  top:   `${(i * 6.3 + 1.4) % 100}%`,
  size:  1.4 + (i % 5) * 0.55,
  delay: (i * 0.19) % 5,
  dur:   3.0 + (i % 7) * 0.48,
  color: i % 3 === 0 ? "rgba(139,92,246,0.65)"
       : i % 3 === 1 ? "rgba(6,182,212,0.55)"
                     : "rgba(59,130,246,0.50)",
}));

/* ── Benefits list ─────────────────────────────────────────────── */
const BENEFITS = [
  { icon: "🤖", title: "AI Symptom Checker",      desc: "Instant analysis powered by clinical AI models" },
  { icon: "💊", title: "Smart Medicine Reminders", desc: "Never miss a dose with intelligent scheduling" },
  { icon: "📊", title: "Health Analytics",         desc: "Track vitals, trends, and wellness progress" },
  { icon: "🏥", title: "Find Nearby Hospitals",    desc: "Locate the best healthcare facilities near you" },
];

/* ── AI Network lines SVG ──────────────────────────────────────── */
const NetworkLines = memo(() => (
  <svg
    className="absolute inset-0 w-full h-full pointer-events-none"
    style={{ zIndex: 2, opacity: 0.16 }}
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden
  >
    <defs>
      <linearGradient id="rg1" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%"   stopColor="#8b5cf6" stopOpacity="0"/>
        <stop offset="50%"  stopColor="#8b5cf6" stopOpacity="0.9"/>
        <stop offset="100%" stopColor="#06b6d4" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="rg2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%"   stopColor="#06b6d4" stopOpacity="0"/>
        <stop offset="50%"  stopColor="#3b82f6" stopOpacity="0.7"/>
        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0"/>
      </linearGradient>
    </defs>
    {/* Horizontal sweep lines */}
    {[100, 250, 420, 590, 750, 870].map((y, i) => (
      <line key={`h${i}`} x1="0" y1={y} x2="1440" y2={y}
        stroke="url(#rg1)" strokeWidth="0.6" strokeDasharray="160 280"
        style={{ animation: `regNetDash ${6.5 + i * 1.3}s linear ${i * 0.7}s infinite` }}
      />
    ))}
    {/* Diagonal lines */}
    {[0, 220, 480, 720, 980, 1240].map((x, i) => (
      <line key={`d${i}`} x1={x} y1="0" x2={x + 380} y2="900"
        stroke="url(#rg2)" strokeWidth="0.5" strokeDasharray="120 260"
        style={{ animation: `regNetDash ${8 + i * 1.0}s linear ${i * 1.1}s infinite` }}
      />
    ))}
    {/* Node dots */}
    {[[100,250],[420,480],[590,220],[750,720],[250,590],[870,100],[480,870]].map(([x,y],i)=>(
      <circle key={`nd${i}`} cx={x} cy={y} r="2.5"
        fill={i%2===0?"#8b5cf6":"#06b6d4"} opacity="0.65"/>
    ))}
  </svg>
));

/* ── Parallax background wrapper (desktop) ─────────────────────── */
function ParallaxBg({ loaded }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, 80]);
  return (
    <motion.div
      style={{ y, position: "absolute", inset: "-8% 0 -8%", willChange: "transform" }}
      aria-hidden
    >
      <div style={{
        width: "100%", height: "100%",
        backgroundImage: loaded ? `url(${REG_BG})` : "none",
        backgroundSize: "cover",
        backgroundPosition: "center 25%",
        backgroundRepeat: "no-repeat",
        animation: "regBgIn 1.5s ease forwards",
      }} />
    </motion.div>
  );
}

/* ── Password strength (now using real 5-level validator) ─────── */
function getStrength(pw) {
  if (!pw) return { level: 0, label: "", color: "" };
  return getPasswordStrength(pw);
}

/* ── Animation variants ─────────────────────────────────────────── */
const cardVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };
const itemVariant  = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } };

/* ══════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════ */
function Register() {
  injectRegStyles();

  const navigate = useNavigate();
  const { register: doRegister } = useAuth();
  const pageRef  = useRef(null);

  const [bgLoaded,    setBgLoaded]    = useState(false);
  const [mousePos,    setMousePos]    = useState({ x: 0, y: 0 });
  const [form,        setForm]        = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPass,    setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [errors,      setErrors]      = useState({});
  const [agreed,      setAgreed]      = useState(false);
  const [emailSuggestion, setEmailSuggestion] = useState("");
  const pwStrength = getStrength(form.password);
  const pwIssues   = validatePasswordStrength(form.password);

  /* ── Backend health check (runs on mount + every 10s) ─────────── */
  const [serverOnline, setServerOnline] = useState(null); // null = checking
  useEffect(() => {
    let timer;
    const check = async () => {
      try {
        const res = await fetch("/api/", { signal: AbortSignal.timeout(3000) });
        setServerOnline(res.ok || res.status < 500);
      } catch {
        setServerOnline(false);
      }
    };
    check();
    timer = setInterval(check, 10000); // re-check every 10s
    return () => clearInterval(timer);
  }, []);

  /* Preload background image */
  useEffect(() => {
    const img = new Image();
    img.src     = REG_BG;
    img.onload  = () => setBgLoaded(true);
    img.onerror = () => setBgLoaded(false);
    return () => { img.onload = null; img.onerror = null; };
  }, []);

  /* Mouse-reactive orbs */
  useEffect(() => {
    const move = (e) => {
      const rect = pageRef.current?.getBoundingClientRect();
      if (!rect) return;
      setMousePos({
        x: ((e.clientX - rect.left) / rect.width  - 0.5) * 45,
        y: ((e.clientY - rect.top)  / rect.height - 0.5) * 35,
      });
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);

  /* Form helpers */
  const validate = () => {
    const e = {};
    if (!form.name.trim())  e.name = "Full name is required.";

    // Email: format + disposable domain
    if (!form.email) {
      e.email = "Email is required.";
    } else {
      const emailCheck = validateEmail(form.email);
      if (!emailCheck.valid) e.email = emailCheck.error;
    }

    // Password: full strength check
    const pwIssueList = validatePasswordStrength(form.password);
    if (!form.password) {
      e.password = "Password is required.";
    } else if (pwIssueList.length > 0) {
      e.password = `Must include: ${pwIssueList.slice(0, 2).join(", ")}${pwIssueList.length > 2 ? " and more" : ""}.`;
    }

    if (!form.confirm)                         e.confirm = "Please confirm your password.";
    else if (form.confirm !== form.password)   e.confirm = "Passwords do not match.";
    if (!agreed)                               e.agreed  = "You must accept the terms.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(p => ({ ...p, [e.target.name]: "" }));
    // Live email suggestion
    if (e.target.name === "email") {
      const check = validateEmail(e.target.value);
      setEmailSuggestion(check.suggestion || "");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    const result = await doRegister({
      name:     form.name,
      email:    form.email,
      password: form.password,
    });
    setLoading(false);

    if (!result.success) {
      toast.error(result.error || "Registration failed. Please try again.");
      return;
    }

    // ✅ Account created — show success and redirect to login
    toast.success("Account created successfully. Please log in.", { duration: 5000, icon: "✅" });
    navigate("/login", { replace: true });
  };

  /* Input style helpers */
  const inputBase = (hasError) => ({
    width: "100%", background: "rgba(8,14,32,0.88)",
    border: `1px solid ${hasError ? "#ef4444" : "rgba(139,92,246,0.28)"}`,
    borderRadius: "0.75rem", padding: "0.85rem 1rem", fontSize: "0.875rem",
    color: "#f1f5f9", outline: "none", transition: "border-color 0.2s, box-shadow 0.2s",
  });
  const onFocus = (e) => {
    e.target.style.borderColor = "#8b5cf6";
    e.target.style.boxShadow   = "0 0 0 3px rgba(139,92,246,0.18)";
  };
  const onBlur = (e, hasError) => {
    e.target.style.borderColor = hasError ? "#ef4444" : "rgba(139,92,246,0.28)";
    e.target.style.boxShadow   = "none";
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen flex relative overflow-hidden"
      style={{ background: "#030711" }}
    >

      {/* ════════════════════════════════════════════════════════════
          BACKGROUND SYSTEM (9 layers)
      ════════════════════════════════════════════════════════════ */}

      {/* L1: Exclusive Unsplash background with parallax */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <ParallaxBg loaded={bgLoaded} />
      </div>

      {/* L2: Dark base tint for readability */}
      <div className="absolute inset-0" style={{ zIndex: 1, background: "rgba(3,7,17,0.70)" }} aria-hidden />

      {/* L3: Violet-to-cyan brand gradient */}
      <div className="absolute inset-0" style={{
        zIndex: 1,
        background: "linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(6,182,212,0.08) 50%, rgba(59,130,246,0.10) 100%)",
      }} aria-hidden />

      {/* L4: Top-edge violet glow */}
      <div className="absolute inset-0" style={{
        zIndex: 1,
        background: "radial-gradient(ellipse 65% 50% at 50% -8%, rgba(139,92,246,0.18) 0%, transparent 60%)",
      }} aria-hidden />

      {/* L5: Bottom vignette */}
      <div className="absolute inset-0" style={{
        zIndex: 1,
        background: "linear-gradient(to bottom, transparent 50%, rgba(3,7,17,0.80) 100%)",
      }} aria-hidden />

      {/* L6: AI Network lines */}
      <NetworkLines />

      {/* L7: Animated grid */}
      <div className="absolute inset-0" style={{
        zIndex: 2, opacity: 0.08,
        backgroundImage: `
          linear-gradient(rgba(139,92,246,0.25) 1px, transparent 1px),
          linear-gradient(90deg, rgba(139,92,246,0.25) 1px, transparent 1px)`,
        backgroundSize: "55px 55px",
        maskImage: "radial-gradient(ellipse 90% 85% at 50% 50%, black 25%, transparent 80%)",
      }} aria-hidden />

      {/* L8: Mouse-reactive glow orbs */}
      <motion.div className="absolute rounded-full blur-3xl pointer-events-none" style={{
        zIndex: 2, width: 480, height: 480,
        top: "5%", left: "15%",
        background: "radial-gradient(circle, rgba(139,92,246,0.14) 0%, transparent 70%)",
        animation: "regGlow 9s ease-in-out infinite",
      }}
        animate={{ x: mousePos.x * 0.35, y: mousePos.y * 0.28 }}
        transition={{ type: "spring", stiffness: 35, damping: 22 }}
        aria-hidden
      />
      <motion.div className="absolute rounded-full blur-3xl pointer-events-none" style={{
        zIndex: 2, width: 380, height: 380,
        bottom: "10%", right: "10%",
        background: "radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)",
        animation: "regGlow 11s ease-in-out 2.5s infinite",
      }}
        animate={{ x: mousePos.x * -0.28, y: mousePos.y * -0.22 }}
        transition={{ type: "spring", stiffness: 35, damping: 22 }}
        aria-hidden
      />

      {/* L9: Horizontal AI scan line */}
      <div className="absolute left-0 right-0 pointer-events-none" style={{
        zIndex: 3, height: 1,
        background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.55) 25%, rgba(6,182,212,0.55) 75%, transparent)",
        animation: "regScan 9s ease-in-out 2s infinite",
        top: "0%",
      }} aria-hidden />

      {/* L10: Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 3 }} aria-hidden>
        {PARTICLES.map((p, i) => (
          <div key={i} className="absolute rounded-full" style={{
            left: p.left, top: p.top,
            width: p.size, height: p.size,
            background: p.color,
            animation: `regParticle ${p.dur}s ${p.delay}s ease-in-out infinite`,
          }} />
        ))}
      </div>

      {/* L11: Top edge accent line */}
      <div className="absolute top-0 left-0 right-0 pointer-events-none" style={{
        zIndex: 4, height: 2,
        background: "linear-gradient(90deg, transparent, #8b5cf6 30%, #06b6d4 70%, transparent)",
        opacity: 0.8,
      }} aria-hidden />

      {/* ════════════════════════════════════════════════════════════
          LEFT PANEL — Branding + Benefits + Floating Icons
      ════════════════════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.75 }}
        className="hidden lg:flex flex-col justify-center relative flex-1 px-16 py-12"
        style={{
          zIndex: 20,
          background: "rgba(3,6,18,0.70)",
          backdropFilter: "blur(22px)",
          borderRight: "1px solid rgba(139,92,246,0.15)",
        }}
      >
        {/* Floating healthcare icons */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {FLOAT_ICONS.map(({ Icon, x, y, size, delay, color }, i) => (
            <motion.div key={i} className="absolute" style={{ left: x, top: y }}
              animate={{ y: [0, -14, 0], opacity: [0.18, 0.42, 0.18] }}
              transition={{ duration: 4 + i * 0.5, delay, repeat: Infinity, ease: "easeInOut" }}>
              <Icon style={{ fontSize: size, color }} />
            </motion.div>
          ))}
        </div>

        {/* Subtle glow behind logo */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)" }} />

        {/* Logo */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="flex items-center gap-3 mb-12">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #8b5cf6, #06b6d4)", boxShadow: "0 8px 28px rgba(139,92,246,0.45)" }}>
            <FaHeartbeat className="text-white" />
          </div>
          <div>
            <p className="font-black text-white text-lg leading-tight">MediAssist AI</p>
            <p className="text-xs font-semibold" style={{ color: "#8b5cf6" }}>Smart Healthcare Platform</p>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4"
            style={{ background: "rgba(139,92,246,0.10)", border: "1px solid rgba(139,92,246,0.28)" }}>
            <HiSparkles className="text-violet-400 text-xs" />
            <span className="text-violet-300 text-xs font-semibold">Create Your Account — Free Forever</span>
          </div>
          <h1 className="text-4xl font-black text-white leading-tight mb-3"
            style={{ textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
            Your Personal<br />
            <span style={{
              background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 0 20px rgba(139,92,246,0.4))",
            }}>
              Health Assistant
            </span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-sm">
            Join over 500,000 people managing their health smarter with AI-powered insights,
            reminders, and real-time analytics.
          </p>
        </motion.div>

        {/* Benefits */}
        <motion.div variants={cardVariants} initial="hidden" animate="visible" className="space-y-3">
          {BENEFITS.map((b, i) => (
            <motion.div key={i} variants={itemVariant}
              className="flex items-start gap-4 p-4 rounded-2xl"
              style={{ background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.13)" }}>
              <div className="text-2xl flex-shrink-0">{b.icon}</div>
              <div>
                <p className="font-bold text-sm text-white">{b.title}</p>
                <p className="text-xs mt-0.5" style={{ color: "#94a3b8" }}>{b.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Security badge */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}
          className="mt-8 flex items-center gap-3 p-4 rounded-2xl"
          style={{ background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.15)" }}>
          <FaShieldAlt className="text-cyan-400 text-xl flex-shrink-0" />
          <div>
            <p className="text-white font-bold text-sm">HIPAA Compliant & Secure</p>
            <p className="text-slate-500 text-xs mt-0.5">256-bit AES encryption · ISO 27001 certified</p>
          </div>
        </motion.div>
      </motion.div>

      {/* ════════════════════════════════════════════════════════════
          RIGHT PANEL — Registration Form
      ════════════════════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.75 }}
        className="flex flex-col justify-center w-full lg:w-[480px] flex-shrink-0 px-6 lg:px-12 py-10"
        style={{
          zIndex: 20,
          background: "rgba(4,9,24,0.84)",
          backdropFilter: "blur(30px)",
          borderLeft: "1px solid rgba(139,92,246,0.10)",
        }}
      >
        {/* Mobile logo */}
        <div className="flex lg:hidden items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #8b5cf6, #06b6d4)" }}>
            <FaHeartbeat className="text-white text-sm" />
          </div>
          <p className="font-black text-white">MediAssist AI</p>
        </div>

        {/* Form header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-3"
            style={{ background: "rgba(139,92,246,0.10)", border: "1px solid rgba(139,92,246,0.28)" }}>
            <HiSparkles className="text-violet-400 text-xs" />
            <span className="text-violet-300 text-xs font-semibold">Free Account · No Credit Card</span>
          </div>
          <h2 className="text-2xl font-black text-white mb-1">Create Account</h2>
          <p className="text-sm" style={{ color: "#64748b" }}>Start your health journey in seconds</p>
        </motion.div>

        {/* ── Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>

          {/* Full Name */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
            <label className="block text-xs font-bold mb-1.5" style={{ color: "#cbd5e1" }}>
              Full Name <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs pointer-events-none" />
              <input id="reg-name" name="name" type="text" autoComplete="name"
                value={form.name} onChange={handleChange} placeholder="Alex Johnson"
                style={{ ...inputBase(!!errors.name), paddingLeft: "2.5rem" }}
                onFocus={onFocus} onBlur={e => onBlur(e, !!errors.name)} />
            </div>
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
          </motion.div>

          {/* Email */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }}>
            <label className="block text-xs font-bold mb-1.5" style={{ color: "#cbd5e1" }}>
              Email Address <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs pointer-events-none" />
              <input id="reg-email" name="email" type="email" autoComplete="email"
                value={form.email} onChange={handleChange} placeholder="you@example.com"
                style={{ ...inputBase(!!errors.email), paddingLeft: "2.5rem" }}
                onFocus={onFocus} onBlur={e => onBlur(e, !!errors.email)} />
            </div>
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            {!errors.email && emailSuggestion && (
              <p className="text-yellow-400 text-xs mt-1">
                {emailSuggestion}{" "}
                <button type="button" className="underline hover:no-underline"
                  onClick={() => {
                    const suggested = form.email.replace(/@.+/, "@" + emailSuggestion.replace("Did you mean @", ""));
                    setForm(p => ({ ...p, email: suggested }));
                    setEmailSuggestion("");
                  }}>Use it</button>
              </p>
            )}
          </motion.div>

          {/* Password */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.40 }}>
            <label className="block text-xs font-bold mb-1.5" style={{ color: "#cbd5e1" }}>
              Password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs pointer-events-none" />
              <input id="reg-password" name="password" type={showPass ? "text" : "password"} autoComplete="new-password"
                value={form.password} onChange={handleChange} placeholder="Create a strong password"
                style={{ ...inputBase(!!errors.password), paddingLeft: "2.5rem", paddingRight: "2.75rem" }}
                onFocus={onFocus} onBlur={e => onBlur(e, !!errors.password)} />
              <button type="button" onClick={() => setShowPass(p => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                {showPass ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
              </button>
            </div>
            {form.password && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1,2,3,4,5].map(s => (
                    <div key={s} className="flex-1 h-1 rounded-full transition-all duration-300"
                      style={{ background: s <= pwStrength.level ? pwStrength.color : "rgba(255,255,255,0.08)" }} />
                  ))}
                </div>
                <p className="text-xs font-semibold" style={{ color: pwStrength.color }}>{pwStrength.label} password</p>
              </div>
            )}
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
          </motion.div>

          {/* Confirm Password */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.46 }}>
            <label className="block text-xs font-bold mb-1.5" style={{ color: "#cbd5e1" }}>
              Confirm Password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs pointer-events-none" />
              <input id="reg-confirm" name="confirm" type={showConfirm ? "text" : "password"} autoComplete="new-password"
                value={form.confirm} onChange={handleChange} placeholder="Repeat your password"
                style={{ ...inputBase(!!errors.confirm), paddingLeft: "2.5rem", paddingRight: "2.75rem" }}
                onFocus={onFocus} onBlur={e => onBlur(e, !!errors.confirm)} />
              {form.confirm && form.confirm === form.password ? (
                <FaCheckCircle className="absolute right-3.5 top-1/2 -translate-y-1/2 text-green-400 text-xs pointer-events-none" />
              ) : (
                <button type="button" onClick={() => setShowConfirm(p => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showConfirm ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                </button>
              )}
            </div>
            {errors.confirm && <p className="text-red-400 text-xs mt-1">{errors.confirm}</p>}
          </motion.div>

          {/* Terms checkbox */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }}
            className="flex items-start gap-3">
            <button type="button" onClick={() => setAgreed(p => !p)}
              className="flex-shrink-0 w-5 h-5 rounded-md border-2 mt-0.5 flex items-center justify-center transition-all"
              style={{
                background: agreed ? "linear-gradient(135deg, #8b5cf6, #06b6d4)" : "transparent",
                borderColor: agreed ? "#8b5cf6" : "rgba(139,92,246,0.32)",
              }}>
              {agreed && <FaCheckCircle className="text-white" style={{ fontSize: 10 }} />}
            </button>
            <p className="text-xs leading-relaxed" style={{ color: "#64748b" }}>
              I agree to the{" "}
              <Link to="/terms" className="font-semibold hover:underline" style={{ color: "#8b5cf6" }}>Terms of Service</Link>
              {" "}and{" "}
              <Link to="/privacy" className="font-semibold hover:underline" style={{ color: "#8b5cf6" }}>Privacy Policy</Link>
            </p>
          </motion.div>
          {errors.agreed && <p className="text-red-400 text-xs -mt-2">{errors.agreed}</p>}

          {/* ── Backend status indicator ─────────────────────────── */}
          {serverOnline === false && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2 p-3 rounded-xl"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.35)" }}
            >
              <span style={{ fontSize: 16 }}>🔴</span>
              <div>
                <p className="text-red-400 text-xs font-bold">Backend server is offline</p>
                <p className="text-slate-500 text-xs mt-0.5">
                  Open a terminal and run:<br />
                  <code style={{ color: "#f97316", fontFamily: "monospace" }}>cd server &amp;&amp; npm run dev</code>
                </p>
              </div>
            </motion.div>
          )}

          {serverOnline === null && (
            <p className="text-center text-xs" style={{ color: "#475569" }}>
              <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 animate-pulse mr-1.5" />
              Connecting to server…
            </p>
          )}

          {/* Submit button */}
          <motion.button
            type="submit" disabled={loading || serverOnline === false}
            whileHover={!loading && serverOnline !== false ? { scale: 1.02 } : {}}
            whileTap={!loading && serverOnline !== false ? { scale: 0.98 } : {}}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.58 }}
            className="w-full py-3.5 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              background: (loading || serverOnline === false)
                ? "rgba(139,92,246,0.4)"
                : "linear-gradient(135deg, #8b5cf6, #06b6d4)",
              boxShadow: (loading || serverOnline === false)
                ? "none"
                : "0 8px 32px rgba(139,92,246,0.45), 0 0 60px rgba(139,92,246,0.12)",
            }}
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating Account…</>
            ) : serverOnline === false ? (
              <>🔴 Server Offline — Cannot Register</>
            ) : (
              <><FaRobot /> Create Free Account</>
            )}
          </motion.button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px" style={{ background: "rgba(139,92,246,0.18)" }} />
          <span className="text-xs font-medium" style={{ color: "#475569" }}>Already a member?</span>
          <div className="flex-1 h-px" style={{ background: "rgba(139,92,246,0.18)" }} />
        </div>

        {/* Sign-in link */}
        <Link to="/login"
          className="w-full py-3 rounded-xl font-bold text-sm text-center transition-all hover:scale-[1.02] block"
          style={{ background: "transparent", border: "1px solid rgba(139,92,246,0.28)", color: "#a78bfa" }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(139,92,246,0.08)"; e.currentTarget.style.borderColor = "rgba(139,92,246,0.45)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(139,92,246,0.28)"; }}
        >
          Sign In Instead
        </Link>

        <p className="text-center text-xs mt-6" style={{ color: "#1e293b" }}>
          Protected by 256-bit AES encryption · HIPAA Compliant
        </p>
      </motion.div>
    </div>
  );
}

export default Register;
