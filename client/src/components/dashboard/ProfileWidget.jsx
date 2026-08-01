import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaUser, FaArrowRight, FaCheckCircle } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

function ProfileWidget() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const profile = [
    { label: "Age",        value: "28 years" },
    { label: "Blood Type", value: "O+"       },
    { label: "BMI",        value: "22.4"     },
    { label: "Allergies",  value: "None"     },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      onClick={() => navigate("/profile")}
      whileHover={{ y: -3, scale: 1.01 }}
      className="rounded-2xl p-5 cursor-pointer"
      style={{
        background: "rgba(15,23,42,0.85)",
        border: "1px solid rgba(6,182,212,0.15)",
        transition: "border-color 0.2s ease, box-shadow 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "rgba(6,182,212,0.35)";
        e.currentTarget.style.boxShadow  = "0 8px 30px rgba(6,182,212,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(6,182,212,0.15)";
        e.currentTarget.style.boxShadow  = "none";
      }}
      role="link"
      aria-label="View profile"
    >
      {/* Avatar + name */}
      <div className="flex items-center gap-4 mb-5">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl text-white flex-shrink-0"
          style={{
            background: "linear-gradient(135deg, #06b6d4, #8b5cf6)",
            boxShadow: "0 6px 20px rgba(6,182,212,0.35)",
          }}
        >
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>
        <div>
          <p className="text-white font-bold text-base leading-none">
            {user?.name || "User"}
          </p>
          <p className="text-slate-500 text-xs mt-1">
            {user?.email || "user@example.com"}
          </p>
          <div className="flex items-center gap-1.5 mt-1.5">
            <FaCheckCircle className="text-green-400 text-xs" />
            <span className="text-green-400 text-xs font-medium">Premium Member</span>
          </div>
        </div>
      </div>

      {/* Health stats grid */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {profile.map((p) => (
          <div
            key={p.label}
            className="p-2.5 rounded-xl"
            style={{ background: "rgba(255,255,255,0.04)" }}
          >
            <p className="text-slate-500 text-xs">{p.label}</p>
            <p className="text-white text-sm font-semibold mt-0.5">{p.value}</p>
          </div>
        ))}
      </div>

      {/* CTA button — decorative inside the clickable card */}
      <div
        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold"
        style={{
          background: "rgba(6,182,212,0.1)",
          border: "1px solid rgba(6,182,212,0.2)",
          color: "#06b6d4",
        }}
      >
        <FaUser className="text-xs" />
        View Full Profile
        <FaArrowRight className="text-xs" />
      </div>
    </motion.div>
  );
}

export default ProfileWidget;
