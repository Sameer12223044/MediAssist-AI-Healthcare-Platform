import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaPhoneAlt,
  FaAmbulance,
  FaHospital,
  FaShieldAlt,
  FaHeart,
  FaTint,
  FaArrowLeft,
  FaExclamationTriangle,
  FaFire,
} from "react-icons/fa";
import { MdEmergency, MdLocalPolice } from "react-icons/md";
import { HiSparkles } from "react-icons/hi2";
import DashboardLayout from "../layouts/DashboardLayout";
import toast from "react-hot-toast";

/* ── Emergency contacts ── */
const emergencyContacts = [
  {
    id: "ambulance",
    label: "Ambulance",
    number: "108",
    alt: "Also: 102",
    icon: <FaAmbulance />,
    color: "#ef4444",
    bg: "rgba(239,68,68,0.12)",
    desc: "Medical emergency — immediate dispatch",
  },
  {
    id: "police",
    label: "Police",
    number: "112",
    alt: "Also: 100",
    icon: <MdLocalPolice />,
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.12)",
    desc: "Law enforcement — all emergencies",
  },
  {
    id: "fire",
    label: "Fire Brigade",
    number: "101",
    alt: "National helpline",
    icon: <FaFire />,
    color: "#f97316",
    bg: "rgba(249,115,22,0.12)",
    desc: "Fire, rescue & hazardous incidents",
  },
  {
    id: "women",
    label: "Women Helpline",
    number: "1091",
    alt: "24 × 7 support",
    icon: <FaShieldAlt />,
    color: "#ec4899",
    bg: "rgba(236,72,153,0.12)",
    desc: "Safety & support for women",
  },
  {
    id: "child",
    label: "Child Helpline",
    number: "1098",
    alt: "24 × 7 support",
    icon: <FaHeart />,
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.12)",
    desc: "Child welfare & rescue services",
  },
  {
    id: "disaster",
    label: "Disaster Management",
    number: "1070",
    alt: "NDMA helpline",
    icon: <MdEmergency />,
    color: "#22c55e",
    bg: "rgba(34,197,94,0.12)",
    desc: "Natural disasters & relief operations",
  },
];

/* ── Blood bank info ── */
const bloodBankTips = [
  { group: "A+", compatible: "A+, AB+" },
  { group: "B+", compatible: "B+, AB+" },
  { group: "O+", compatible: "A+, B+, AB+, O+" },
  { group: "AB+", compatible: "AB+ (universal recipient)" },
  { group: "O−", compatible: "All groups (universal donor)" },
];

/* ── First-aid steps ── */
const firstAidSteps = [
  { step: "1", title: "Stay Calm",          desc: "Assess the situation. Do not panic — clear thinking saves lives.", color: "#06b6d4" },
  { step: "2", title: "Call for Help",       desc: "Dial 108 (Ambulance) or 112 (Emergency) immediately.",            color: "#8b5cf6" },
  { step: "3", title: "Ensure Safety",       desc: "Move the person away from danger if the area is unsafe.",         color: "#f97316" },
  { step: "4", title: "Check Breathing",     desc: "Tilt the head back, listen, look for chest rise.",                color: "#22c55e" },
  { step: "5", title: "CPR if Needed",       desc: "30 chest compressions, 2 rescue breaths. Repeat until help arrives.", color: "#ef4444" },
  { step: "6", title: "Stay with Victim",    desc: "Keep them warm, conscious, and reassured until paramedics arrive.", color: "#3b82f6" },
];

const fadeUp = (delay = 0) => ({
  initial:    { opacity: 0, y: 20 },
  animate:    { opacity: 1, y: 0  },
  transition: { duration: 0.45, delay },
});

/* ── SOS pulse button ── */
function SOSButton() {
  const [calling, setCalling] = useState(false);

  const handleSOS = () => {
    setCalling(true);
    toast.error("🚨 SOS Activated — Calling 112 Emergency Services!", {
      duration: 4000,
      style: {
        background: "rgba(239,68,68,0.95)",
        color: "#fff",
        fontWeight: "bold",
        border: "1px solid rgba(239,68,68,0.5)",
      },
    });
    // In a real app: navigator.geolocation + backend SOS trigger
    window.location.href = "tel:112";
    setTimeout(() => setCalling(false), 3000);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Pulsing rings */}
      <div className="relative flex items-center justify-center">
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{ border: "2px solid rgba(239,68,68,0.4)" }}
            animate={{ scale: [1, 1 + i * 0.35], opacity: [0.6, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.4, ease: "easeOut" }}
          />
        ))}
        <motion.button
          onClick={handleSOS}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="relative z-10 w-36 h-36 rounded-full flex flex-col items-center justify-center text-white font-black text-2xl cursor-pointer select-none"
          style={{
            background: calling
              ? "linear-gradient(135deg, #dc2626, #b91c1c)"
              : "linear-gradient(135deg, #ef4444, #dc2626)",
            boxShadow: "0 0 60px rgba(239,68,68,0.5), 0 8px 32px rgba(239,68,68,0.4)",
          }}
          aria-label="SOS Emergency Call"
        >
          <MdEmergency className="text-4xl mb-1" />
          <span className="text-lg tracking-widest">SOS</span>
        </motion.button>
      </div>
      <p className="text-slate-400 text-sm text-center">
        Tap to call <span className="text-red-400 font-bold">112</span> — National Emergency
      </p>
    </div>
  );
}

/* ── Main page ── */
function Emergency() {
  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* ── Page header ── */}
        <motion.div
          {...fadeUp(0)}
          className="flex items-center justify-between flex-wrap gap-4"
        >
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
              style={{
                background: "linear-gradient(135deg, #ef4444, #f97316)",
                boxShadow: "0 6px 20px rgba(239,68,68,0.4)",
              }}
            >
              <MdEmergency className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-black text-2xl">Emergency Centre</h1>
              <p className="text-slate-400 text-sm">Instant access to emergency services & first aid</p>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-all duration-200"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
          >
            <FaArrowLeft className="text-xs" />
            Back to Dashboard
          </Link>
        </motion.div>

        {/* ── Warning banner ── */}
        <motion.div
          {...fadeUp(0.04)}
          className="flex items-center gap-3 px-5 py-3.5 rounded-2xl"
          style={{
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.25)",
          }}
        >
          <FaExclamationTriangle className="text-red-400 text-lg flex-shrink-0" />
          <p className="text-red-300 text-sm">
            <span className="font-bold">Life-threatening emergency?</span>{" "}
            Call <span className="font-black">112</span> or <span className="font-black">108</span> immediately. Do not wait.
          </p>
        </motion.div>

        {/* ── SOS + Nearby hospitals ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* SOS Card */}
          <motion.div
            {...fadeUp(0.08)}
            className="rounded-3xl p-8 flex flex-col items-center justify-center gap-6"
            style={{
              background: "rgba(239,68,68,0.07)",
              border: "1px solid rgba(239,68,68,0.25)",
              minHeight: 280,
            }}
          >
            <SOSButton />
          </motion.div>

          {/* Nearby hospitals + blood bank quick actions */}
          <motion.div {...fadeUp(0.1)} className="space-y-4">
            <Link
              to="/hospitals"
              className="flex items-center gap-4 p-5 rounded-2xl transition-all duration-200 group"
              style={{
                background: "rgba(6,182,212,0.07)",
                border: "1px solid rgba(6,182,212,0.2)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(6,182,212,0.13)";
                e.currentTarget.style.borderColor = "rgba(6,182,212,0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(6,182,212,0.07)";
                e.currentTarget.style.borderColor = "rgba(6,182,212,0.2)";
              }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(6,182,212,0.15)", color: "#06b6d4" }}
              >
                <FaHospital className="text-xl" />
              </div>
              <div className="flex-1">
                <p className="text-white font-bold">Find Nearby Hospitals</p>
                <p className="text-slate-400 text-sm mt-0.5">Locate emergency rooms & trauma centres</p>
              </div>
              <span className="text-cyan-500 text-xl group-hover:translate-x-1 transition-transform">›</span>
            </Link>

            <a
              href="tel:104"
              className="flex items-center gap-4 p-5 rounded-2xl transition-all duration-200 group"
              style={{
                background: "rgba(239,68,68,0.07)",
                border: "1px solid rgba(239,68,68,0.2)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(239,68,68,0.13)";
                e.currentTarget.style.borderColor = "rgba(239,68,68,0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(239,68,68,0.07)";
                e.currentTarget.style.borderColor = "rgba(239,68,68,0.2)";
              }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444" }}
              >
                <FaTint className="text-xl" />
              </div>
              <div className="flex-1">
                <p className="text-white font-bold">Blood Bank Helpline</p>
                <p className="text-slate-400 text-sm mt-0.5">Call 104 — 24×7 blood availability info</p>
              </div>
              <span className="text-red-400 font-black text-lg">104</span>
            </a>

            <div
              className="flex items-center gap-3 p-4 rounded-2xl"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <HiSparkles className="text-cyan-400 flex-shrink-0" />
              <p className="text-slate-400 text-xs leading-relaxed">
                Save these numbers in your phone. Share your location when calling emergency services.
              </p>
            </div>
          </motion.div>
        </div>

        {/* ── Emergency contacts grid ── */}
        <motion.div {...fadeUp(0.14)}>
          <div className="flex items-center gap-2 mb-4">
            <FaPhoneAlt className="text-red-400 text-sm" />
            <h2 className="text-white font-bold text-lg">Emergency Contacts</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {emergencyContacts.map((c, i) => (
              <motion.a
                key={c.id}
                href={`tel:${c.number}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14 + i * 0.06 }}
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all duration-200"
                style={{ background: c.bg, border: `1px solid ${c.color}30` }}
              >
                {/* Icon */}
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: `${c.color}20`, color: c.color }}
                >
                  {c.icon}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold text-sm">{c.label}</p>
                  <p className="text-slate-400 text-xs mt-0.5 truncate">{c.desc}</p>
                  <p className="text-xs mt-1 font-medium" style={{ color: c.color }}>{c.alt}</p>
                </div>

                {/* Number */}
                <div className="flex flex-col items-end flex-shrink-0">
                  <span className="text-xl font-black" style={{ color: c.color }}>{c.number}</span>
                  <div className="flex items-center gap-1 mt-1">
                    <FaPhoneAlt className="text-xs" style={{ color: c.color }} />
                    <span className="text-xs font-semibold" style={{ color: c.color }}>Call</span>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        </motion.div>

        {/* ── First Aid Instructions ── */}
        <motion.div {...fadeUp(0.3)}>
          <div className="flex items-center gap-2 mb-4">
            <FaHeart className="text-red-400 text-sm" />
            <h2 className="text-white font-bold text-lg">Emergency First Aid</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {firstAidSteps.map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.06 }}
                className="flex gap-4 p-4 rounded-2xl"
                style={{
                  background: "rgba(15,23,42,0.85)",
                  border: `1px solid ${s.color}20`,
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0 mt-0.5"
                  style={{ background: `${s.color}18`, color: s.color }}
                >
                  {s.step}
                </div>
                <div className="min-w-0">
                  <p className="text-white font-bold text-sm">{s.title}</p>
                  <p className="text-slate-400 text-xs mt-1 leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Blood group compatibility ── */}
        <motion.div
          {...fadeUp(0.42)}
          className="rounded-2xl p-5"
          style={{ background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.18)" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <FaTint className="text-red-400" />
            <h2 className="text-white font-bold text-lg">Blood Group Compatibility</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {bloodBankTips.map((b) => (
              <div
                key={b.group}
                className="p-3 rounded-xl text-center"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(239,68,68,0.12)" }}
              >
                <p className="text-red-400 font-black text-xl">{b.group}</p>
                <p className="text-slate-500 text-xs mt-1">Can donate to</p>
                <p className="text-white text-xs font-semibold mt-0.5">{b.compatible}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Bottom CTA ── */}
        <motion.div
          {...fadeUp(0.48)}
          className="flex items-center justify-between gap-4 p-5 rounded-2xl flex-wrap"
          style={{ background: "rgba(6,182,212,0.05)", border: "1px solid rgba(6,182,212,0.15)" }}
        >
          <div className="flex items-center gap-3">
            <HiSparkles className="text-cyan-400 text-lg flex-shrink-0" />
            <div>
              <p className="text-white font-bold text-sm">Stay Prepared</p>
              <p className="text-slate-400 text-xs mt-0.5">Keep your emergency contacts updated in your profile</p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Link
              to="/profile"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:scale-105"
              style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", boxShadow: "0 4px 15px rgba(6,182,212,0.3)" }}
            >
              Update Profile
            </Link>
            <Link
              to="/hospitals"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-all duration-200"
              style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}
            >
              Find Hospitals
            </Link>
          </div>
        </motion.div>

      </div>
    </DashboardLayout>
  );
}

export default Emergency;
