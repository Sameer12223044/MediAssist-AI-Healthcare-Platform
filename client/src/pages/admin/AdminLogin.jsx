import { useState } from "react";
import { Navigate, useNavigate, useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaHeartbeat, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaShieldAlt } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { useAdmin, ROLES, ROLE_LABELS, ROLE_COLORS } from "../../context/AdminContext";
import PageBackground from "../../components/PageBackground";
import toast from "react-hot-toast";

const DEMO_CREDS = [
  { role: ROLES.ADMIN,  email: "admin@mediassist.ai",  password: "Admin@123",  badge: "Full Access"   },
  { role: ROLES.EDITOR, email: "editor@mediassist.ai", password: "Editor@123", badge: "Content Only"  },
];

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
  size: Math.random() * 4 + 2,
  delay: Math.random() * 4, duration: 3 + Math.random() * 4,
}));

function AdminLogin() {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [selected, setSelected] = useState(null);
  const { adminLogin, isAdminAuthenticated } = useAdmin();
  const navigate  = useNavigate();
  const location  = useLocation();

  // If already authenticated, redirect with the proper Navigate component (not navigate() in render)
  if (isAdminAuthenticated) {
    return <Navigate to={location.state?.from || "/admin/dashboard"} replace />;
  }

  const fillDemo = (cred) => {
    setSelected(cred.role);
    setEmail(cred.email);
    setPassword(cred.password);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) { toast.error("Enter email and password"); return; }
    setLoading(true);
    // Login is synchronous (localStorage + state) — no await needed
    const result = adminLogin(email, password);
    setLoading(false);
    if (result === true) {
      toast.success("Welcome to Admin Panel!");
      const dest = location.state?.from || "/admin/dashboard";
      navigate(dest, { replace: true });
    } else {
      toast.error(result);
    }
  };

  const inputBase = {
    width: "100%", padding: "0.75rem 1rem 0.75rem 2.75rem",
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "0.875rem", fontSize: "0.875rem", color: "#f1f5f9",
    outline: "none", transition: "all 0.2s",
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: "#020817" }}>

      {/* Route-aware background image */}
      <PageBackground scope="admin" />

      {/* Particles */}
      {PARTICLES.map(p => (
        <motion.div key={p.id} className="absolute rounded-full pointer-events-none"
          style={{ left: p.left, top: p.top, width: p.size, height: p.size, background: "rgba(6,182,212,0.4)" }}
          animate={{ y: [0, -20, 0], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity }} />
      ))}

      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-[0.07] blur-3xl pointer-events-none"
        style={{ background: "#06b6d4" }} />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-[0.06] blur-3xl pointer-events-none"
        style={{ background: "#8b5cf6" }} />

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10 px-4">

        {/* Card */}
        <div className="rounded-3xl overflow-hidden"
          style={{ background: "rgba(13,20,40,0.9)", border: "1px solid rgba(6,182,212,0.15)", backdropFilter: "blur(20px)", boxShadow: "0 32px 80px rgba(0,0,0,0.6)" }}>

          {/* Header */}
          <div className="px-8 pt-8 pb-6 text-center" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <motion.div whileHover={{ rotate: 5, scale: 1.05 }} className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 8px 24px rgba(6,182,212,0.4)" }}>
              <FaHeartbeat className="text-white text-xl" />
            </motion.div>
            <h1 className="text-xl font-black text-white mb-1">Admin Panel</h1>
            <p className="text-slate-400 text-sm">MediAssist AI — Enterprise Dashboard</p>
          </div>

          {/* Demo role selectors */}
          <div className="px-8 pt-6">
            <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: "#94a3b8" }}>Quick Login</p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {DEMO_CREDS.map(cred => {
                const style = ROLE_COLORS[cred.role];
                const active = selected === cred.role;
                return (
                  <motion.button key={cred.role} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => fillDemo(cred)}
                    className="py-2.5 px-2 rounded-xl text-center transition-all"
                    style={{
                      background: active ? style.bg : "rgba(255,255,255,0.04)",
                      border: `1px solid ${active ? style.border : "rgba(255,255,255,0.08)"}`,
                    }}>
                    <p className="text-xs font-bold" style={{ color: active ? style.color : "#94a3b8" }}>
                      {ROLE_LABELS[cred.role]}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: active ? style.color : "#94a3b8", opacity: 0.85 }}>
                      {cred.badge}
                    </p>
                  </motion.button>
                );
              })}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 pb-8">
              {/* Email */}
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="Admin Email" style={inputBase}
                  onFocus={e => { e.target.style.borderColor = "#06b6d4"; e.target.style.boxShadow = "0 0 0 3px rgba(6,182,212,0.12)"; }}
                  onBlur={e  => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.boxShadow = "none"; }} />
              </div>
              {/* Password */}
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Password" style={{ ...inputBase, paddingRight: "2.75rem" }}
                  onFocus={e => { e.target.style.borderColor = "#06b6d4"; e.target.style.boxShadow = "0 0 0 3px rgba(6,182,212,0.12)"; }}
                  onBlur={e  => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.boxShadow = "none"; }} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPw ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {/* Submit */}
              <motion.button type="submit" disabled={loading}
                whileHover={!loading ? { scale: 1.02 } : {}} whileTap={!loading ? { scale: 0.98 } : {}}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white transition-all relative overflow-hidden disabled:opacity-70"
                style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 8px 24px rgba(6,182,212,0.4)" }}>
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing In...</>
                ) : (
                  <><FaShieldAlt /> Sign In to Dashboard</>
                )}
              </motion.button>

              {/* Trust row */}
              <div className="flex items-center justify-center gap-4 pt-2">
                {["AES-256 Encrypted", "Role-Based Access", "Session Protected"].map(t => (
                  <div key={t} className="flex items-center gap-1">
                    <HiSparkles className="text-cyan-400 text-xs" />
                    <span className="text-xs" style={{ color: "#94a3b8" }}>{t}</span>
                  </div>
                ))}
              </div>
            </form>
          </div>
        </div>

        <p className="text-center text-xs mt-4" style={{ color: "#64748b" }}>
          <Link to="/" className="hover:text-cyan-400 transition-colors">← Back to MediAssist AI</Link>
        </p>
      </motion.div>
    </div>
  );
}

export default AdminLogin;
