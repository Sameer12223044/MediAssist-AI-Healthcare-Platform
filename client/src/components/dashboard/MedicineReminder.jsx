import { motion } from "framer-motion";
import { FaPills, FaCheckCircle, FaClock } from "react-icons/fa";

const medicines = [
  {
    name: "Vitamin D3",
    dose: "1000 IU • 1 capsule",
    time: "8:00 AM",
    status: "taken",
    color: "#22c55e",
  },
  {
    name: "Omega-3",
    dose: "500mg • 2 softgels",
    time: "6:00 PM",
    status: "upcoming",
    color: "#06b6d4",
  },
  {
    name: "Metformin",
    dose: "500mg • 1 tablet",
    time: "9:00 PM",
    status: "upcoming",
    color: "#8b5cf6",
  },
];

function MedicineReminder() {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: "rgba(15,23,42,0.85)",
        border: "1px solid rgba(139,92,246,0.2)",
      }}
    >
      <div className="flex items-center gap-3 mb-5">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: "rgba(139,92,246,0.12)", color: "#8b5cf6" }}
        >
          <FaPills />
        </div>
        <div>
          <h4 className="text-white font-bold text-base leading-none">Medicine Reminder</h4>
          <p className="text-slate-500 text-xs mt-0.5">Today's schedule</p>
        </div>
      </div>

      <div className="space-y-3">
        {medicines.map((med, i) => (
          <motion.div
            key={med.name}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
            className="flex items-center gap-3 p-3 rounded-xl"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: `${med.color}15`, color: med.color }}
            >
              <FaPills className="text-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold">{med.name}</p>
              <p className="text-slate-500 text-xs">{med.dose}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="flex items-center gap-1.5 justify-end">
                {med.status === "taken" ? (
                  <FaCheckCircle className="text-green-400 text-sm" />
                ) : (
                  <FaClock className="text-slate-500 text-sm" />
                )}
                <span
                  className="text-xs font-semibold"
                  style={{ color: med.status === "taken" ? "#22c55e" : "#94a3b8" }}
                >
                  {med.time}
                </span>
              </div>
              <span
                className="text-xs capitalize"
                style={{ color: med.status === "taken" ? "#22c55e" : "#64748b" }}
              >
                {med.status}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default MedicineReminder;
