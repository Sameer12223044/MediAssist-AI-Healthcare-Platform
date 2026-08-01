import { useState } from "react";
import { motion } from "framer-motion";
import {
  FaHospital,
  FaMapMarkerAlt,
  FaPhone,
  FaClock,
  FaStar,
  FaSearch,
  FaFilter,
  FaDirections,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import DashboardLayout from "../layouts/DashboardLayout";

/* ─────────────────────────────────────────────
   Hospital data — Indian hospitals
───────────────────────────────────────────── */
const hospitals = [
  {
    id: 1,
    name: "AIIMS New Delhi",
    type: "Government Teaching Hospital",
    distance: "0.8 km",
    address: "Sri Aurobindo Marg, Ansari Nagar, New Delhi – 110029",
    mapsQuery: "AIIMS New Delhi, Ansari Nagar",
    phone: "+91 11 2658 8500",
    rating: 4.9,
    reviews: 8721,
    open: true,
    hours: "24/7 Emergency",
    color: "#06b6d4",
    departments: ["Cardiology", "Neurology", "Emergency", "Oncology"],
    image: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&q=75",
  },
  {
    id: 2,
    name: "Apollo Hospitals, Chennai",
    type: "Multi-Specialty Hospital",
    distance: "1.4 km",
    address: "21, Greams Lane, Off Greams Road, Chennai – 600006",
    mapsQuery: "Apollo Hospitals Greams Road Chennai",
    phone: "+91 44 2829 0200",
    rating: 4.8,
    reviews: 5340,
    open: true,
    hours: "24/7",
    color: "#8b5cf6",
    departments: ["Pediatrics", "Surgery", "Psychiatry", "Orthopedics"],
    image: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=600&q=75",
  },
  {
    id: 3,
    name: "Fortis Hospital, Bengaluru",
    type: "Super Speciality Hospital",
    distance: "2.1 km",
    address: "14, Cunningham Road, Vasanth Nagar, Bengaluru – 560052",
    mapsQuery: "Fortis Hospital Cunningham Road Bengaluru",
    phone: "+91 80 6621 4444",
    rating: 4.7,
    reviews: 4210,
    open: true,
    hours: "24/7",
    color: "#22c55e",
    departments: ["Dermatology", "Radiology", "Internal Medicine", "Urology"],
    image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&q=75",
  },
  {
    id: 4,
    name: "Medanta — The Medicity, Gurugram",
    type: "Multi-Specialty Hospital",
    distance: "2.8 km",
    address: "CH Baktawar Singh Road, Sector 38, Gurugram – 122001",
    mapsQuery: "Medanta The Medicity Gurugram",
    phone: "+91 124 441 4141",
    rating: 4.6,
    reviews: 3890,
    open: true,
    hours: "24/7 Emergency",
    color: "#f97316",
    departments: ["Emergency", "Psychiatry", "Trauma", "General Medicine"],
    image: "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600&q=75",
  },
  {
    id: 5,
    name: "Narayana Health, Hyderabad",
    type: "Cardiac & Multi-Speciality",
    distance: "3.2 km",
    address: "Banjara Hills, Road No. 12, Hyderabad – 500034",
    mapsQuery: "Narayana Health Banjara Hills Hyderabad",
    phone: "+91 40 4930 0000",
    rating: 4.5,
    reviews: 2760,
    open: false,
    hours: "8 AM – 8 PM",
    color: "#3b82f6",
    departments: ["Cardiology", "Neurosurgery", "Maternity", "Radiology"],
    image: "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=600&q=75",
  },
  {
    id: 6,
    name: "Max Super Speciality Hospital, Delhi",
    type: "Super Speciality Hospital",
    distance: "3.8 km",
    address: "1, Press Enclave Road, Saket, New Delhi – 110017",
    mapsQuery: "Max Super Speciality Hospital Saket Delhi",
    phone: "+91 11 2651 5050",
    rating: 4.7,
    reviews: 6120,
    open: true,
    hours: "24/7 Emergency",
    color: "#ec4899",
    departments: ["Oncology", "Neurology", "Cardiology", "Transplant"],
    image: "https://images.unsplash.com/photo-1629904853716-f0bc54eea481?w=600&q=75",
  },
  {
    id: 7,
    name: "Kokilaben Dhirubhai Ambani Hospital, Mumbai",
    type: "Tertiary Care Hospital",
    distance: "4.5 km",
    address: "Rao Saheb Achutrao Patwardhan Marg, Four Bungalows, Andheri West, Mumbai – 400053",
    mapsQuery: "Kokilaben Dhirubhai Ambani Hospital Mumbai",
    phone: "+91 22 3069 6969",
    rating: 4.8,
    reviews: 7340,
    open: true,
    hours: "24/7",
    color: "#f59e0b",
    departments: ["Robotic Surgery", "Cancer Care", "Orthopedics", "Neurosciences"],
    image: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=600&q=75",
  },
  {
    id: 8,
    name: "Manipal Hospitals, Bengaluru",
    type: "Multi-Specialty Chain Hospital",
    distance: "5.1 km",
    address: "98, HAL Airport Road, Kodihalli, Bengaluru – 560017",
    mapsQuery: "Manipal Hospitals HAL Airport Road Bengaluru",
    phone: "+91 80 2502 4444",
    rating: 4.6,
    reviews: 4980,
    open: true,
    hours: "24/7",
    color: "#14b8a6",
    departments: ["Pediatrics", "Spine Surgery", "Nephrology", "Dermatology"],
    image: "https://images.unsplash.com/photo-1578991624414-276ef23a534f?w=600&q=75",
  },
];

const specialties = ["All", "Emergency", "Cardiology", "Neurology", "Pediatrics", "Orthopedics", "Dermatology", "Oncology"];

/* Opens Google Maps with the hospital's address query in a new tab */
function openDirections(mapsQuery) {
  const encoded = encodeURIComponent(mapsQuery);
  window.open(
    `https://www.google.com/maps/search/?api=1&query=${encoded}`,
    "_blank",
    "noopener,noreferrer"
  );
}

function Hospitals() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filtered = hospitals.filter((h) => {
    const matchSearch =
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.type.toLowerCase().includes(search.toLowerCase()) ||
      h.address.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "All" || h.departments.includes(filter);
    return matchSearch && matchFilter;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #f97316, #06b6d4)", boxShadow: "0 6px 20px rgba(249,115,22,0.4)" }}
          >
            <FaHospital className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-black text-2xl">Nearby Hospitals</h1>
            <p className="text-slate-400 text-sm">Find top-rated hospitals and clinics near you</p>
          </div>
          <div
            className="ml-auto hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)" }}
          >
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-300 text-sm font-semibold">Live Data</span>
          </div>
        </motion.div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Nearby Hospitals", value: hospitals.length,                          color: "#06b6d4" },
            { label: "Open Now",          value: hospitals.filter(h => h.open).length,     color: "#22c55e" },
            { label: "Top Rated (4.7+)",  value: hospitals.filter(h => h.rating >= 4.7).length, color: "#8b5cf6" },
            { label: "Emergency Units",   value: hospitals.filter(h => h.departments.includes("Emergency")).length, color: "#ef4444" },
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

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search — icon vertically centered, paddingLeft via inline style to prevent Tailwind override */}
          <div className="relative flex-1">
            <FaSearch
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none"
              style={{ zIndex: 1 }}
            />
            <input
              type="text"
              placeholder="Search hospitals by name, type, or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-4 py-3 rounded-xl text-sm text-white placeholder-slate-600 transition-all duration-200"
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

          {/* Specialty filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <FaFilter className="text-slate-500 text-sm flex-shrink-0" />
            {specialties.map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className="px-3 py-2 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: filter === s ? "linear-gradient(135deg, #06b6d4, #3b82f6)" : "rgba(255,255,255,0.06)",
                  color:      filter === s ? "#fff" : "#94a3b8",
                  border:     filter === s ? "none" : "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Hospital Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((h, i) => (
            <motion.div
              key={h.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl overflow-hidden relative"
              style={{ background: "rgba(15,23,42,0.9)", border: `1px solid ${h.color}20` }}
            >
              {/* Hospital image banner */}
              <div className="relative h-40 overflow-hidden">
                <img
                  src={h.image || "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&q=75"}
                  alt={`${h.name} — healthcare facility`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  style={{ filter: "brightness(0.75)" }}
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 40%, rgba(9,14,30,0.95) 100%)` }} />
                {/* Open/closed badge over image */}
                <span
                  className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{ background: h.open ? "rgba(34,197,94,0.85)" : "rgba(239,68,68,0.85)", color: "#fff", backdropFilter: "blur(4px)" }}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${h.open ? "bg-white animate-pulse" : "bg-white"}`} />
                  {h.open ? "Open" : "Closed"}
                </span>
              </div>

              {/* Ambient glow */}
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: h.color }} />

              <div className="relative z-10 p-5">
                {/* Name + type row */}
                <div className="flex items-center gap-3 min-w-0 mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${h.color}15`, border: `1px solid ${h.color}25`, color: h.color }}
                  >
                    <FaHospital className="text-lg" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-white font-bold text-base leading-tight">{h.name}</h3>
                    <p className="text-slate-400 text-xs mt-0.5">{h.type}</p>
                  </div>
                </div>

                {/* Info rows */}
                <div className="space-y-1.5 mb-4">
                  <div className="flex items-start gap-2">
                    <FaMapMarkerAlt className="text-xs text-slate-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-400 text-xs leading-relaxed">{h.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaPhone className="text-xs text-slate-500 flex-shrink-0" />
                    <a
                      href={`tel:${h.phone.replace(/\D/g, "")}`}
                      className="text-slate-400 text-xs hover:text-white transition-colors"
                    >
                      {h.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaClock className="text-xs text-slate-500 flex-shrink-0" />
                    <span className="text-slate-400 text-xs">{h.hours}</span>
                  </div>
                </div>

                {/* Department tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {h.departments.map((d) => (
                    <span
                      key={d}
                      className="px-2 py-0.5 rounded-md text-xs font-medium"
                      style={{ background: `${h.color}12`, color: h.color }}
                    >
                      {d}
                    </span>
                  ))}
                </div>

                {/* Footer: distance + rating + actions */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <FaMapMarkerAlt style={{ color: h.color }} className="text-xs" />
                    <span className="text-white font-semibold text-sm">{h.distance} away</span>
                    <div className="flex items-center gap-1 ml-2">
                      <FaStar className="text-amber-400 text-xs" />
                      <span className="text-white text-sm font-semibold">{h.rating}</span>
                      <span className="text-slate-500 text-xs">({h.reviews.toLocaleString("en-IN")})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Phone call button */}
                    <a
                      href={`tel:${h.phone.replace(/\D/g, "")}`}
                      className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110"
                      style={{ background: `${h.color}15`, color: h.color }}
                      title={`Call ${h.name}`}
                    >
                      <FaPhone className="text-sm" />
                    </a>

                    {/* Directions → Google Maps */}
                    <button
                      onClick={() => openDirections(h.mapsQuery)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white transition-all hover:scale-105 hover:brightness-110"
                      style={{ background: `linear-gradient(135deg, ${h.color}, ${h.color}bb)` }}
                      title={`Get directions to ${h.name}`}
                    >
                      <FaDirections /> Directions
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <FaHospital className="text-slate-700 text-5xl mx-auto mb-4" />
            <p className="text-slate-400 text-lg font-semibold">No hospitals match your search</p>
            <p className="text-slate-600 text-sm mt-1">Try a different name, type, or specialty filter</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Hospitals;
