import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaCalendarAlt,
  FaPlus,
  FaClock,
  FaUser,
  FaStethoscope,
  FaCheckCircle,
  FaTimes,
  FaTrash,
  FaMapMarkerAlt,
  FaBell,
  FaStar,
  FaRupeeSign,
  FaSearch,
  FaUserMd,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import DashboardLayout from "../layouts/DashboardLayout";
import toast from "react-hot-toast";

/* ─────────────────────────────────────────────
   Existing appointment records
───────────────────────────────────────────── */
const initialAppointments = [
  {
    id: 1,
    doctor: "Dr. Priya Singh",
    specialty: "Cardiology",
    hospital: "AIIMS New Delhi",
    date: "2024-07-15",
    time: "10:00 AM",
    status: "upcoming",
    color: "#06b6d4",
    mode: "In-Person",
    notes: "Bring previous ECG reports",
  },
  {
    id: 2,
    doctor: "Dr. Arjun Verma",
    specialty: "General Physician",
    hospital: "Apollo Hospitals, Chennai",
    date: "2024-07-22",
    time: "2:30 PM",
    status: "upcoming",
    color: "#8b5cf6",
    mode: "Video Call",
    notes: "Annual health checkup",
  },
  {
    id: 3,
    doctor: "Dr. Ananya Sharma",
    specialty: "Dermatology",
    hospital: "Fortis Hospital, Bengaluru",
    date: "2024-06-28",
    time: "11:00 AM",
    status: "completed",
    color: "#22c55e",
    mode: "In-Person",
    notes: "Follow-up for skin allergy",
  },
  {
    id: 4,
    doctor: "Dr. Rajesh Kumar",
    specialty: "Endocrinology",
    hospital: "Medanta — The Medicity, Gurugram",
    date: "2024-06-10",
    time: "9:00 AM",
    status: "completed",
    color: "#f97316",
    mode: "In-Person",
    notes: "Blood sugar monitoring review",
  },
];

/* ─────────────────────────────────────────────
   Indian Doctor Directory
───────────────────────────────────────────── */
const doctorDirectory = [
  {
    id: "d1",
    name: "Dr. Priya Singh",
    specialty: "Cardiologist",
    hospital: "AIIMS New Delhi",
    city: "New Delhi",
    experience: 18,
    fee: 1500,
    rating: 4.9,
    reviews: 1240,
    color: "#06b6d4",
    initials: "PS",
    slots: ["9:00 AM", "11:00 AM", "2:00 PM", "4:30 PM"],
    available: true,
  },
  {
    id: "d2",
    name: "Dr. Rahul Sharma",
    specialty: "Neurologist",
    hospital: "Max Super Speciality Hospital, Delhi",
    city: "New Delhi",
    experience: 14,
    fee: 1800,
    rating: 4.8,
    reviews: 987,
    color: "#8b5cf6",
    initials: "RS",
    slots: ["10:00 AM", "12:00 PM", "3:00 PM"],
    available: true,
  },
  {
    id: "d3",
    name: "Dr. Arjun Verma",
    specialty: "Orthopedic Surgeon",
    hospital: "Apollo Hospitals, Chennai",
    city: "Chennai",
    experience: 20,
    fee: 2000,
    rating: 4.9,
    reviews: 1560,
    color: "#22c55e",
    initials: "AV",
    slots: ["9:30 AM", "11:30 AM", "4:00 PM"],
    available: true,
  },
  {
    id: "d4",
    name: "Dr. Neha Gupta",
    specialty: "Dermatologist",
    hospital: "Fortis Hospital, Bengaluru",
    city: "Bengaluru",
    experience: 10,
    fee: 1200,
    rating: 4.7,
    reviews: 834,
    color: "#ec4899",
    initials: "NG",
    slots: ["10:30 AM", "12:30 PM", "5:00 PM"],
    available: true,
  },
  {
    id: "d5",
    name: "Dr. Vivek Mehta",
    specialty: "General Physician",
    hospital: "Medanta — The Medicity, Gurugram",
    city: "Gurugram",
    experience: 12,
    fee: 900,
    rating: 4.8,
    reviews: 2310,
    color: "#f97316",
    initials: "VM",
    slots: ["8:00 AM", "10:00 AM", "1:00 PM", "3:30 PM", "6:00 PM"],
    available: true,
  },
  {
    id: "d6",
    name: "Dr. Ananya Sharma",
    specialty: "Endocrinologist",
    hospital: "Narayana Health, Hyderabad",
    city: "Hyderabad",
    experience: 16,
    fee: 1600,
    rating: 4.6,
    reviews: 720,
    color: "#3b82f6",
    initials: "AS",
    slots: ["9:00 AM", "11:00 AM", "3:00 PM"],
    available: true,
  },
  {
    id: "d7",
    name: "Dr. Sunita Agarwal",
    specialty: "Gynaecologist",
    hospital: "Kokilaben Dhirubhai Ambani Hospital, Mumbai",
    city: "Mumbai",
    experience: 22,
    fee: 2200,
    rating: 4.9,
    reviews: 1890,
    color: "#14b8a6",
    initials: "SA",
    slots: ["10:00 AM", "12:00 PM", "4:00 PM"],
    available: true,
  },
  {
    id: "d8",
    name: "Dr. Karthik Nair",
    specialty: "Pulmonologist",
    hospital: "Manipal Hospitals, Bengaluru",
    city: "Bengaluru",
    experience: 9,
    fee: 1100,
    rating: 4.6,
    reviews: 612,
    color: "#f59e0b",
    initials: "KN",
    slots: ["9:00 AM", "11:30 AM", "2:30 PM", "5:00 PM"],
    available: false,
  },
  {
    id: "d9",
    name: "Dr. Meera Pillai",
    specialty: "Pediatrician",
    hospital: "Apollo Hospitals, Chennai",
    city: "Chennai",
    experience: 13,
    fee: 1300,
    rating: 4.8,
    reviews: 1450,
    color: "#a78bfa",
    initials: "MP",
    slots: ["8:30 AM", "10:30 AM", "1:30 PM", "4:00 PM"],
    available: true,
  },
  {
    id: "d10",
    name: "Dr. Ravi Shankar",
    specialty: "Gastroenterologist",
    hospital: "Yashoda Hospitals, Hyderabad",
    city: "Hyderabad",
    experience: 17,
    fee: 1700,
    rating: 4.7,
    reviews: 890,
    color: "#34d399",
    initials: "RS",
    slots: ["10:00 AM", "12:00 PM", "3:30 PM"],
    available: true,
  },
];

const doctorList    = doctorDirectory.map((d) => d.name);
const specialties   = ["Cardiology", "General Physician", "Dermatology", "Endocrinology", "Neurology", "Pediatrics", "Orthopedics", "Gynecology", "Pulmonology", "Gastroenterology"];
const hospitalList  = [
  "AIIMS New Delhi",
  "Apollo Hospitals, Chennai",
  "Fortis Hospital, Bengaluru",
  "Medanta, Gurugram",
  "Narayana Health, Hyderabad",
  "Max Super Speciality Hospital, Delhi",
  "Kokilaben Hospital, Mumbai",
  "Manipal Hospitals, Bengaluru",
  "Yashoda Hospitals, Hyderabad",
];

const LS_APPTS = "mediassist_appointments";

function loadAppointments() {
  try {
    const raw = localStorage.getItem(LS_APPTS);
    if (raw) return JSON.parse(raw);
  } catch { /**/ }
  return initialAppointments;
}
function saveAppointments(appts) {
  try { localStorage.setItem(LS_APPTS, JSON.stringify(appts)); } catch { /**/ }
}

function Appointments() {
  const [appointments, setAppointments] = useState(() => loadAppointments());
  const [showModal,    setShowModal]    = useState(false);
  const [activeTab,    setActiveTab]    = useState("upcoming");
  const [docSearch,    setDocSearch]    = useState("");
  const [form, setForm] = useState({
    doctor: "", specialty: "General Physician",
    hospital: hospitalList[0], date: "", time: "", mode: "In-Person", notes: "",
  });

  /* Persist on every change */
  useEffect(() => { saveAppointments(appointments); }, [appointments]);

  /* ── Book from directory ── */
  const handleBookFromDirectory = (doc) => {
    setForm((f) => ({
      ...f,
      doctor: doc.name,
      specialty: doc.specialty,
      hospital: doc.hospital,
    }));
    setShowModal(true);
  };

  /* ── Save appointment ── */
  const handleAdd = () => {
    if (!form.doctor || !form.date || !form.time) {
      toast.error("Please fill in doctor name, date, and time");
      return;
    }
    const newAppt = {
      id: Date.now(),
      ...form,
      status: "upcoming",
      color: ["#06b6d4", "#8b5cf6", "#22c55e", "#f97316"][appointments.length % 4],
    };
    setAppointments([newAppt, ...appointments]);
    setShowModal(false);
    setForm({ doctor: "", specialty: "General Physician", hospital: hospitalList[0], date: "", time: "", mode: "In-Person", notes: "" });
    toast.success("Appointment scheduled successfully!");
  };

  const handleDelete = (id) => {
    setAppointments(appointments.filter((a) => a.id !== id));
    toast.success("Appointment cancelled");
  };

  const filtered = appointments.filter((a) => a.status === activeTab);
  const upcomingCount  = appointments.filter((a) => a.status === "upcoming").length;
  const completedCount = appointments.filter((a) => a.status === "completed").length;
  const thisMonthCount = appointments.filter((a) => {
    try {
      const d = new Date(a.date);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    } catch { return false; }
  }).length;

  const filteredDocs = doctorDirectory.filter(
    (d) =>
      d.name.toLowerCase().includes(docSearch.toLowerCase()) ||
      d.specialty.toLowerCase().includes(docSearch.toLowerCase()) ||
      d.city.toLowerCase().includes(docSearch.toLowerCase()) ||
      d.hospital.toLowerCase().includes(docSearch.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between flex-wrap gap-4"
        >
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", boxShadow: "0 6px 20px rgba(59,130,246,0.4)" }}
            >
              <FaCalendarAlt className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-black text-2xl">Appointments</h1>
              <p className="text-slate-400 text-sm">Manage your doctor appointments</p>
            </div>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-105"
            style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", boxShadow: "0 4px 15px rgba(59,130,246,0.35)" }}
          >
            <FaPlus /> Book Appointment
          </button>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Upcoming",      value: upcomingCount,       color: "#06b6d4" },
            { label: "Completed",     value: completedCount,      color: "#22c55e" },
            { label: "This Month",    value: thisMonthCount,      color: "#8b5cf6" },
            { label: "Total Doctors", value: doctorDirectory.length, color: "#f97316" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="rounded-2xl p-4 text-center"
              style={{ background: "rgba(15,23,42,0.85)", border: `1px solid ${s.color}20` }}
            >
              <p className="text-3xl font-black mb-1" style={{ color: s.color }}>{s.value}</p>
              <p className="text-slate-400 text-xs">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2">
          {["upcoming", "completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all"
              style={{
                background: activeTab === tab ? "linear-gradient(135deg, #3b82f6, #8b5cf6)" : "rgba(255,255,255,0.06)",
                color:      activeTab === tab ? "#fff" : "#94a3b8",
                border:     activeTab === tab ? "none"  : "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {tab} ({tab === "upcoming" ? upcomingCount : completedCount})
            </button>
          ))}
        </div>

        {/* Appointment Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl p-5 relative overflow-hidden"
              style={{ background: "rgba(15,23,42,0.9)", border: `1px solid ${a.color}25` }}
            >
              <div className="absolute top-0 right-0 w-28 h-28 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: a.color }} />
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                      style={{ background: `${a.color}15`, border: `1px solid ${a.color}30`, color: a.color }}
                    >
                      <FaStethoscope />
                    </div>
                    <div>
                      <h3 className="text-white font-bold">{a.doctor}</h3>
                      <p className="text-slate-400 text-xs mt-0.5">{a.specialty}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-bold"
                      style={{
                        background: a.status === "upcoming" ? `${a.color}15` : "rgba(34,197,94,0.12)",
                        color:      a.status === "upcoming" ? a.color : "#22c55e",
                      }}
                    >
                      {a.status === "upcoming" ? "Upcoming" : "✓ Done"}
                    </span>
                    {a.status === "upcoming" && (
                      <button
                        onClick={() => handleDelete(a.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-400/10 transition-all"
                        title="Cancel appointment"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt className="text-xs flex-shrink-0" style={{ color: a.color }} />
                    <span className="text-white text-sm font-semibold">
                      {new Date(a.date).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaClock className="text-xs flex-shrink-0" style={{ color: a.color }} />
                    <span className="text-slate-300 text-sm">{a.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaMapMarkerAlt className="text-xs flex-shrink-0 text-slate-500" />
                    <span className="text-slate-400 text-xs">{a.hospital}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span
                    className="px-2.5 py-1 rounded-md text-xs font-semibold"
                    style={{ background: `${a.color}10`, color: a.color }}
                  >
                    {a.mode}
                  </span>
                  {a.notes && (
                    <p className="text-slate-500 text-xs italic max-w-[180px] truncate">{a.notes}</p>
                  )}
                  {a.status === "upcoming" && (
                    <button
                      onClick={() => toast.success("Reminder set!")}
                      className="flex items-center gap-1.5 text-xs font-semibold transition-all hover:scale-105"
                      style={{ color: a.color }}
                    >
                      <FaBell className="text-xs" /> Remind Me
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          {filtered.length === 0 && (
            <div className="col-span-2 text-center py-16">
              <FaCalendarAlt className="text-slate-700 text-5xl mx-auto mb-4" />
              <p className="text-slate-400 text-lg font-semibold">No {activeTab} appointments</p>
              {activeTab === "upcoming" && (
                <button
                  onClick={() => setShowModal(true)}
                  className="mt-4 px-6 py-2.5 rounded-xl text-sm font-semibold text-white"
                  style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}
                >
                  Book your first appointment
                </button>
              )}
            </div>
          )}
        </div>

        {/* ═══════════════════════════════════════
            Doctor Directory
        ════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          {/* Section header */}
          <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
            <div className="flex items-center gap-2">
              <FaUserMd className="text-cyan-400" />
              <h2 className="text-white font-bold text-xl">Doctor Directory</h2>
              <span
                className="px-2 py-0.5 rounded-full text-xs font-semibold"
                style={{ background: "rgba(6,182,212,0.12)", color: "#06b6d4" }}
              >
                {doctorDirectory.length} Doctors
              </span>
            </div>

            {/* Doctor search — icon centered, paddingLeft via inline style */}
            <div className="relative w-full sm:w-72">
              <FaSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none"
                style={{ zIndex: 1 }}
              />
              <input
                type="text"
                placeholder="Search by name, specialty, city..."
                value={docSearch}
                onChange={(e) => setDocSearch(e.target.value)}
                className="w-full pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-600 transition-all duration-200"
                style={{
                  paddingLeft: "2.25rem",
                  background: "rgba(15,23,42,0.85)",
                  border: "1px solid rgba(30,58,138,0.4)",
                  outline: "none",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#06b6d4")}
                onBlur={(e)  => (e.target.style.borderColor = "rgba(30,58,138,0.4)")}
              />
            </div>
          </div>

          {/* Doctor cards — 3-column grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredDocs.map((doc, i) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl p-5 relative overflow-hidden"
                style={{ background: "rgba(15,23,42,0.9)", border: `1px solid ${doc.color}20` }}
              >
                {/* Ambient glow */}
                <div
                  className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-3xl opacity-10 pointer-events-none"
                  style={{ background: doc.color }}
                />

                <div className="relative z-10">
                  {/* Avatar + Name + Availability */}
                  <div className="flex items-start gap-3 mb-4">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg text-white flex-shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${doc.color}, ${doc.color}88)`,
                        boxShadow: `0 6px 20px ${doc.color}35`,
                      }}
                    >
                      {doc.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-bold text-sm leading-tight">{doc.name}</h3>
                      <p className="text-xs font-semibold mt-0.5" style={{ color: doc.color }}>{doc.specialty}</p>
                      <p className="text-slate-500 text-xs mt-0.5 truncate">{doc.hospital}</p>
                    </div>
                    <span
                      className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold flex-shrink-0"
                      style={{
                        background: doc.available ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)",
                        color:      doc.available ? "#22c55e" : "#ef4444",
                      }}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${doc.available ? "bg-green-400 animate-pulse" : "bg-red-400"}`} />
                      {doc.available ? "Available" : "Busy"}
                    </span>
                  </div>

                  {/* Meta row */}
                  <div className="flex items-center gap-3 mb-3 flex-wrap">
                    <div className="flex items-center gap-1">
                      <FaMapMarkerAlt className="text-slate-500 text-xs" />
                      <span className="text-slate-400 text-xs">{doc.city}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FaUser className="text-slate-500 text-xs" />
                      <span className="text-slate-400 text-xs">{doc.experience} yrs exp</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FaStar className="text-amber-400 text-xs" />
                      <span className="text-white text-xs font-semibold">{doc.rating}</span>
                      <span className="text-slate-500 text-xs">({doc.reviews})</span>
                    </div>
                  </div>

                  {/* Time slots */}
                  <div className="mb-4">
                    <p className="text-slate-500 text-xs mb-2">Available Slots</p>
                    <div className="flex flex-wrap gap-1.5">
                      {doc.slots.map((slot) => (
                        <span
                          key={slot}
                          className="px-2 py-0.5 rounded-lg text-xs font-medium"
                          style={{ background: `${doc.color}12`, color: doc.color, border: `1px solid ${doc.color}25` }}
                        >
                          {slot}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Fee + Book button */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-500 text-xs">Consultation Fee</p>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        <FaRupeeSign className="text-white text-xs" />
                        <span className="text-white font-black text-lg">{doc.fee.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleBookFromDirectory(doc)}
                      disabled={!doc.available}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                      style={{
                        background: doc.available
                          ? `linear-gradient(135deg, ${doc.color}, ${doc.color}bb)`
                          : "rgba(255,255,255,0.08)",
                        boxShadow: doc.available ? `0 4px 14px ${doc.color}35` : "none",
                      }}
                    >
                      <FaCalendarAlt className="text-xs" />
                      Book Now
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}

            {filteredDocs.length === 0 && (
              <div className="col-span-3 text-center py-12">
                <FaUserMd className="text-slate-700 text-4xl mx-auto mb-3" />
                <p className="text-slate-400 font-semibold">No doctors match your search</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════
            Booking Modal
        ════════════════════════════════════════ */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
              onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-md rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
                style={{ background: "rgba(9,14,30,0.98)", border: "1px solid rgba(59,130,246,0.3)" }}
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <HiSparkles className="text-blue-400" />
                    <h3 className="text-white font-bold text-lg">Book Appointment</h3>
                  </div>
                  <button
                    onClick={() => setShowModal(false)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 transition-all"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Doctor name */}
                  <div>
                    <label className="text-slate-400 text-xs font-medium block mb-1.5">Doctor Name *</label>
                    <input
                      type="text"
                      list="doc-list"
                      placeholder="e.g. Dr. Priya Singh"
                      value={form.doctor}
                      onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-slate-600"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(59,130,246,0.2)", outline: "none" }}
                      onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                      onBlur={(e)  => (e.target.style.borderColor = "rgba(59,130,246,0.2)")}
                    />
                    <datalist id="doc-list">
                      {doctorList.map((d) => <option key={d} value={d} />)}
                    </datalist>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-400 text-xs font-medium block mb-1.5">Specialty</label>
                      <select
                        value={form.specialty}
                        onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                        className="w-full px-3 py-3 rounded-xl text-sm text-white"
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(59,130,246,0.2)", outline: "none" }}
                      >
                        {specialties.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-400 text-xs font-medium block mb-1.5">Mode</label>
                      <select
                        value={form.mode}
                        onChange={(e) => setForm({ ...form, mode: e.target.value })}
                        className="w-full px-3 py-3 rounded-xl text-sm text-white"
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(59,130,246,0.2)", outline: "none" }}
                      >
                        {["In-Person", "Video Call", "Phone Call"].map((m) => <option key={m}>{m}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-400 text-xs font-medium block mb-1.5">Hospital</label>
                    <select
                      value={form.hospital}
                      onChange={(e) => setForm({ ...form, hospital: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl text-sm text-white"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(59,130,246,0.2)", outline: "none" }}
                    >
                      {hospitalList.map((h) => <option key={h}>{h}</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-400 text-xs font-medium block mb-1.5">Date *</label>
                      <input
                        type="date"
                        value={form.date}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl text-sm text-white"
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(59,130,246,0.2)", outline: "none", colorScheme: "dark" }}
                        onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                        onBlur={(e)  => (e.target.style.borderColor = "rgba(59,130,246,0.2)")}
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 text-xs font-medium block mb-1.5">Time *</label>
                      <input
                        type="time"
                        value={form.time}
                        onChange={(e) => setForm({ ...form, time: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl text-sm text-white"
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(59,130,246,0.2)", outline: "none", colorScheme: "dark" }}
                        onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                        onBlur={(e)  => (e.target.style.borderColor = "rgba(59,130,246,0.2)")}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-400 text-xs font-medium block mb-1.5">Notes (optional)</label>
                    <textarea
                      placeholder="Any notes for this appointment..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-slate-600 resize-none"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(59,130,246,0.2)", outline: "none" }}
                    />
                  </div>

                  <button
                    onClick={handleAdd}
                    className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all hover:scale-105"
                    style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", boxShadow: "0 6px 20px rgba(59,130,246,0.3)" }}
                  >
                    Book Appointment
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </DashboardLayout>
  );
}

export default Appointments;
