/**
 * Hero.jsx — Premium MediAssist-AI landing hero with:
 *  • Full-bleed Unsplash background image (AI healthcare themed)
 *  • Soft parallax on desktop via mouse movement
 *  • Animated AI network SVG lines
 *  • Floating medical particle dots
 *  • Multi-layer overlay system for readability
 *  • All original content preserved exactly
 */
import { useEffect, useRef, useState, memo } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  FaRobot, FaArrowRight, FaShieldAlt, FaChartLine, FaCheckCircle,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

/* ── Background image (high-res Unsplash — AI/healthcare themed) ── */
const BG_URL = "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1920&q=85&fit=crop&auto=format";

/* ── Floating badges (unchanged) ─────────────────────────────────── */
const floatingBadges = [
  { icon: <FaShieldAlt  className="text-cyan-400"   />, label: "HIPAA Compliant", sub: "Data Secured",      top: "18%", left:  "3%", delay: 0    },
  { icon: <FaChartLine  className="text-green-400"  />, label: "98% Accuracy",    sub: "AI Diagnosis",      top: "65%", left:  "2%", delay: 0.3  },
  { icon: <FaCheckCircle className="text-purple-400"/>, label: "500K+ Users",     sub: "Trust MediAssist",  top: "18%", right: "3%", delay: 0.15 },
  { icon: <HiSparkles   className="text-orange-400" />, label: "24/7 AI Support", sub: "Always Available",  top: "65%", right: "2%", delay: 0.45 },
];

/* ── Particle positions (deterministic — no random on render) ──── */
const PARTICLES = Array.from({ length: 38 }, (_, i) => ({
  left:     `${(i * 2.7 + 1.3) % 100}%`,
  top:      `${(i * 5.1 + 3.7) % 100}%`,
  size:     1.5 + (i % 4) * 0.6,
  delay:    (i * 0.23) % 5,
  dur:      3.2 + (i % 6) * 0.55,
  color:    i % 3 === 0 ? "rgba(6,182,212,0.6)" : i % 3 === 1 ? "rgba(139,92,246,0.5)" : "rgba(59,130,246,0.5)",
}));

/* ── CSS once injector ──────────────────────────────────────────── */
let _injected = false;
function injectHeroStyles() {
  if (_injected || typeof document === "undefined") return;
  _injected = true;
  const s = document.createElement("style");
  s.textContent = `
    @keyframes heroParticle {
      0%,100% { transform:translateY(0) scale(1); opacity:0.45; }
      50%      { transform:translateY(-22px) scale(1.15); opacity:0.9; }
    }
    @keyframes heroGlow {
      0%,100% { opacity:0.06; transform:scale(1); }
      50%      { opacity:0.14; transform:scale(1.12); }
    }
    @keyframes heroBgFadeIn {
      from { opacity:0; transform:scale(1.06); }
      to   { opacity:1; transform:scale(1.03); }
    }
    @keyframes networkDash {
      to { stroke-dashoffset: -320; }
    }
    @keyframes heroScan {
      0%   { transform:translateY(-100%); opacity:0; }
      10%  { opacity:1; }
      90%  { opacity:1; }
      100% { transform:translateY(600%); opacity:0; }
    }
  `;
  document.head.appendChild(s);
}

/* ── AI Network lines SVG overlay ──────────────────────────────── */
const NetworkLines = memo(() => (
  <svg
    className="absolute inset-0 w-full h-full pointer-events-none"
    style={{ zIndex: 2, opacity: 0.18 }}
    aria-hidden
    preserveAspectRatio="xMidYMid slice"
    viewBox="0 0 1440 900"
  >
    <defs>
      <linearGradient id="nGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%"   stopColor="#06b6d4" stopOpacity="0"/>
        <stop offset="50%"  stopColor="#06b6d4" stopOpacity="0.9"/>
        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="nGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%"   stopColor="#3b82f6" stopOpacity="0"/>
        <stop offset="50%"  stopColor="#3b82f6" stopOpacity="0.7"/>
        <stop offset="100%" stopColor="#06b6d4" stopOpacity="0"/>
      </linearGradient>
    </defs>
    {/* Horizontal sweep lines */}
    {[120, 280, 450, 620, 780].map((y, i) => (
      <line key={`h${i}`} x1="0" y1={y} x2="1440" y2={y}
        stroke="url(#nGrad1)" strokeWidth="0.6"
        strokeDasharray="180 320"
        style={{ animation: `networkDash ${7 + i * 1.4}s linear ${i * 0.8}s infinite` }}
      />
    ))}
    {/* Diagonal lattice */}
    {[0, 240, 480, 720, 960, 1200].map((x, i) => (
      <line key={`d${i}`} x1={x} y1="0" x2={x + 400} y2="900"
        stroke="url(#nGrad2)" strokeWidth="0.5"
        strokeDasharray="140 280"
        style={{ animation: `networkDash ${9 + i * 1.1}s linear ${i * 1.2}s infinite` }}
      />
    ))}
    {/* Node dots at intersections */}
    {[[120,240],[280,480],[450,720],[620,240],[780,960],[180,600],[340,120],[500,360]].map(([x,y],i) => (
      <circle key={`n${i}`} cx={x} cy={y} r="2.5"
        fill={i%2===0?"#06b6d4":"#8b5cf6"} opacity="0.6"
      />
    ))}
  </svg>
));

/* ── Parallax bg layer (desktop only) ──────────────────────────── */
function ParallaxBg({ loaded }) {
  const ref = useRef(null);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 90]);

  return (
    <motion.div
      ref={ref}
      style={{ y, position:"absolute", inset:"-8% 0 -8%", willChange:"transform" }}
      aria-hidden
    >
      <div
        style={{
          width:"100%", height:"100%",
          backgroundImage: loaded ? `url(${BG_URL})` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center 30%",
          backgroundRepeat: "no-repeat",
          animation: "heroBgFadeIn 1.4s ease forwards",
        }}
      />
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   HERO COMPONENT
══════════════════════════════════════════════════════════════════ */
function Hero() {
  injectHeroStyles();
  const [bgLoaded, setBgLoaded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const sectionRef = useRef(null);

  /* Preload background image */
  useEffect(() => {
    const img = new Image();
    img.src = BG_URL;
    img.onload  = () => setBgLoaded(true);
    img.onerror = () => setBgLoaded(false);
    return () => { img.onload = null; img.onerror = null; };
  }, []);

  /* Subtle mouse parallax for desktop glow orbs */
  useEffect(() => {
    const move = (e) => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      setMousePos({
        x: ((e.clientX - rect.left) / rect.width  - 0.5) * 40,
        y: ((e.clientY - rect.top)  / rect.height - 0.5) * 30,
      });
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24"
      style={{ background: "#020817" }}
      aria-label="MediAssist AI Hero"
    >

      {/* ── LAYER 1: Background image with parallax ─────────────────── */}
      <ParallaxBg loaded={bgLoaded} />

      {/* ── LAYER 2: Fallback gradient (shows while image loads) ────── */}
      {!bgLoaded && (
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse 100% 100% at 50% 0%, rgba(6,182,212,0.18) 0%, #020817 60%)",
          }}
          aria-hidden
        />
      )}

      {/* ── LAYER 3: Multi-layer overlay system ────────────────────── */}
      {/* Base dark tint for readability */}
      <div className="absolute inset-0" style={{ background: "rgba(2,8,23,0.72)", zIndex: 1 }} aria-hidden />
      {/* Cyan brand gradient at top */}
      <div className="absolute inset-0" style={{
        zIndex: 1,
        background: "linear-gradient(180deg, rgba(6,182,212,0.10) 0%, transparent 40%)",
      }} aria-hidden />
      {/* Deep vignette at bottom */}
      <div className="absolute inset-0" style={{
        zIndex: 1,
        background: "linear-gradient(to bottom, transparent 40%, rgba(2,8,23,0.85) 100%)",
      }} aria-hidden />
      {/* Radial cyan glow — top center */}
      <div className="absolute inset-0" style={{
        zIndex: 1,
        background: "radial-gradient(ellipse 60% 55% at 50% -5%, rgba(6,182,212,0.14) 0%, transparent 60%)",
      }} aria-hidden />

      {/* ── LAYER 4: AI Network Lines SVG ──────────────────────────── */}
      <NetworkLines />

      {/* ── LAYER 5: Animated grid ─────────────────────────────────── */}
      <div
        className="absolute inset-0"
        style={{
          zIndex: 2, opacity: 0.10,
          backgroundImage: `linear-gradient(rgba(6,182,212,0.2) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6,182,212,0.2) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse 90% 80% at 50% 50%, black 30%, transparent 80%)",
        }}
        aria-hidden
      />

      {/* ── LAYER 6: Mouse-reactive glow orbs ──────────────────────── */}
      <motion.div
        className="absolute rounded-full blur-3xl pointer-events-none"
        style={{
          zIndex: 2, width: 500, height: 500,
          top: "10%", left: "20%",
          background: "radial-gradient(circle, rgba(6,182,212,0.13) 0%, transparent 70%)",
          animation: "heroGlow 8s ease-in-out infinite",
        }}
        animate={{ x: mousePos.x * 0.4, y: mousePos.y * 0.3 }}
        transition={{ type: "spring", stiffness: 40, damping: 25 }}
        aria-hidden
      />
      <motion.div
        className="absolute rounded-full blur-3xl pointer-events-none"
        style={{
          zIndex: 2, width: 400, height: 400,
          bottom: "15%", right: "15%",
          background: "radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)",
          animation: "heroGlow 10s ease-in-out 2s infinite",
        }}
        animate={{ x: mousePos.x * -0.3, y: mousePos.y * -0.25 }}
        transition={{ type: "spring", stiffness: 40, damping: 25 }}
        aria-hidden
      />

      {/* ── LAYER 7: Horizontal scan line (AI effect) ──────────────── */}
      <div
        className="absolute left-0 right-0 pointer-events-none"
        style={{
          zIndex: 3, height: 1,
          background: "linear-gradient(90deg, transparent, rgba(6,182,212,0.5) 30%, rgba(6,182,212,0.5) 70%, transparent)",
          animation: "heroScan 8s ease-in-out 1.5s infinite",
          top: "0%",
        }}
        aria-hidden
      />

      {/* ── LAYER 8: Floating medical particles ────────────────────── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 3 }} aria-hidden>
        {PARTICLES.map((p, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: p.left, top: p.top,
              width: p.size, height: p.size,
              background: p.color,
              animation: `heroParticle ${p.dur}s ${p.delay}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      {/* ── LAYER 9: Top edge cyan accent line ─────────────────────── */}
      <div
        className="absolute top-0 left-0 right-0 pointer-events-none"
        style={{
          zIndex: 4, height: 2,
          background: "linear-gradient(90deg, transparent 0%, #06b6d4 30%, #3b82f6 70%, transparent 100%)",
          opacity: 0.7,
        }}
        aria-hidden
      />

      {/* ════════════════════════════════════════════════════════════
          FLOATING BADGES (unchanged)
      ════════════════════════════════════════════════════════════ */}
      {floatingBadges.map((badge, i) => (
        <motion.div
          key={i}
          className="absolute hidden lg:flex items-center gap-3 px-4 py-3 rounded-2xl"
          style={{
            zIndex: 20,
            top: badge.top, left: badge.left, right: badge.right,
            background: "rgba(8,14,32,0.88)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(6,182,212,0.22)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4), 0 0 20px rgba(6,182,212,0.06)",
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: [0, -8, 0] }}
          transition={{
            opacity: { duration: 0.6, delay: badge.delay + 0.8 },
            y: { duration: 3, delay: badge.delay, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <div className="text-xl">{badge.icon}</div>
          <div>
            <p className="text-white text-sm font-semibold leading-none">{badge.label}</p>
            <p className="text-slate-400 text-xs mt-0.5">{badge.sub}</p>
          </div>
        </motion.div>
      ))}

      {/* ════════════════════════════════════════════════════════════
          MAIN CONTENT (all original — unchanged)
      ════════════════════════════════════════════════════════════ */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8"
          style={{
            background: "rgba(6,182,212,0.1)",
            border: "1px solid rgba(6,182,212,0.3)",
          }}
        >
          <HiSparkles className="text-cyan-400 text-sm" />
          <span className="text-cyan-300 text-sm font-semibold tracking-wide">
            AI-Powered Healthcare Platform
          </span>
          <HiSparkles className="text-cyan-400 text-sm" />
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl md:text-7xl font-black text-white leading-tight mb-6"
          style={{ textShadow: "0 4px 32px rgba(0,0,0,0.7)" }}
        >
          Your Personal{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 50%, #8b5cf6 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 0 24px rgba(6,182,212,0.35))",
            }}
          >
            AI Doctor
          </span>
          <br />
          Available 24/7
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed"
          style={{ textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}
        >
          MediAssist AI combines cutting-edge artificial intelligence with medical expertise to
          deliver instant symptom analysis, medicine reminders, and personalized health insights —
          all in one beautiful platform.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
        >
          <Link
            to="/register"
            className="group inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl text-lg font-bold text-white transition-all duration-300 hover:scale-105"
            style={{
              background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
              boxShadow: "0 8px 30px rgba(6,182,212,0.45), 0 0 60px rgba(6,182,212,0.15)",
            }}
          >
            <FaRobot />
            Start AI Diagnosis Free
            <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl text-lg font-semibold text-slate-300 hover:text-white transition-all duration-300 hover:scale-105"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.15)",
              backdropFilter: "blur(12px)",
            }}
          >
            Sign In to Dashboard
          </Link>
        </motion.div>

        {/* AI Dashboard Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="relative mx-auto"
          style={{ maxWidth: 700 }}
        >
          <div
            className="rounded-3xl overflow-hidden p-1"
            style={{
              background: "linear-gradient(135deg, rgba(6,182,212,0.35), rgba(59,130,246,0.25), rgba(139,92,246,0.25))",
              boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 80px rgba(6,182,212,0.18)",
            }}
          >
            <div className="rounded-[22px] p-8" style={{ background: "rgba(8,14,32,0.96)" }}>
              {/* Window chrome */}
              <div className="flex items-center gap-2 mb-5">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-green-500/70" />
                <div className="ml-4 flex-1 h-6 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }} />
              </div>

              {/* Stat cards */}
              <div className="grid grid-cols-4 gap-3 mb-4">
                {[
                  { label: "Health Score", value: "94", color: "#06b6d4" },
                  { label: "AI Diagnoses", value: "12", color: "#3b82f6" },
                  { label: "Medicines",    value: "3",  color: "#8b5cf6" },
                  { label: "Hospitals",    value: "5",  color: "#22c55e" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl p-3 text-center"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <p className="text-2xl font-black" style={{ color: stat.color }}>{stat.value}</p>
                    <p className="text-slate-500 text-xs mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Feature pills */}
              <div className="grid grid-cols-3 gap-3">
                {["AI Symptom Check", "Medicine Reminder", "Health Reports"].map((item, i) => (
                  <div
                    key={item}
                    className="rounded-xl p-3 flex items-center gap-2"
                    style={{
                      background: "rgba(6,182,212,0.08)",
                      border: "1px solid rgba(6,182,212,0.15)",
                    }}
                  >
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: i === 0 ? "#06b6d4" : i === 1 ? "#8b5cf6" : "#22c55e" }}
                    />
                    <span className="text-slate-300 text-xs font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Glow under card */}
          <div
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-12 blur-2xl rounded-full pointer-events-none"
            style={{ background: "rgba(6,182,212,0.2)", zIndex: -1 }}
            aria-hidden
          />
        </motion.div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="flex flex-wrap items-center justify-center gap-6 mt-10"
        >
          {["500K+ Active Users", "98% AI Accuracy", "HIPAA Compliant", "24/7 AI Support"].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <FaCheckCircle className="text-cyan-400 text-sm" />
              <span className="text-slate-300 text-sm" style={{ textShadow: "0 1px 8px rgba(0,0,0,0.5)" }}>
                {item}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;
