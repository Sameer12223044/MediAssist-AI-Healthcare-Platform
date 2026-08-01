import { motion } from "framer-motion";
import { FaPhoneAlt, FaAmbulance, FaHospital } from "react-icons/fa";
import { MdEmergency } from "react-icons/md";

const contacts = [
  { label: "Emergency", number: "911",          icon: <MdEmergency />, color: "#ef4444" },
  { label: "Ambulance", number: "108",          icon: <FaAmbulance />, color: "#f97316" },
  { label: "Hospital",  number: "1-800-HEALTH", icon: <FaHospital />,  color: "#06b6d4" },
];

function EmergencyContact() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl p-5 w-full"
      style={{
        background: "rgba(239,68,68,0.06)",
        border: "1px solid rgba(239,68,68,0.2)",
        /* overflow visible so nothing is clipped */
        overflow: "visible",
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444" }}
        >
          <MdEmergency className="text-lg" />
        </div>
        <div className="min-w-0">
          <h4 className="text-white font-bold text-base leading-none">Emergency Contacts</h4>
          <p className="text-slate-500 text-xs mt-0.5">Tap to call instantly</p>
        </div>
      </div>

      {/* Contact rows */}
      <div className="space-y-2">
        {contacts.map((c, i) => (
          <motion.a
            key={c.label}
            href={`tel:${c.number}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            /* min-w-0 prevents flex children from overflowing */
            className="flex items-center gap-3 p-3 rounded-xl transition-all duration-200 cursor-pointer w-full min-w-0"
            style={{
              background: `${c.color}08`,
              border: `1px solid ${c.color}20`,
            }}
          >
            {/* Icon */}
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: `${c.color}15`, color: c.color }}
            >
              {c.icon}
            </div>

            {/* Label — flex-1 + min-w-0 so it shrinks properly */}
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate">{c.label}</p>
            </div>

            {/* Phone number — flex-shrink-0 so it never wraps or hides */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <FaPhoneAlt className="text-xs flex-shrink-0" style={{ color: c.color }} />
              <span
                className="text-sm font-bold whitespace-nowrap"
                style={{ color: c.color }}
              >
                {c.number}
              </span>
            </div>
          </motion.a>
        ))}
      </div>
    </motion.div>
  );
}

export default EmergencyContact;
