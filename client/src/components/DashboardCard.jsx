import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

function DashboardCard({
  title,
  description,
  icon,
  color,
  route,
}) {
  const navigate = useNavigate();

  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -5 }}
      transition={{ duration: 0.3 }}
      onClick={() => navigate(route)}
      className="cursor-pointer h-64 rounded-3xl bg-slate-900 border border-slate-700 p-6 shadow-lg hover:border-cyan-400 transition-all flex flex-col justify-between"
    >
      <div className={`text-5xl ${color}`}>
        {icon}
      </div>

      <h2 className="text-white text-2xl font-bold mt-5">
        {title}
      </h2>

      <p className="text-slate-400 mt-3">
        {description}
      </p>

      <button className="mt-6 px-5 py-2 rounded-xl bg-cyan-500 text-white hover:bg-cyan-600 transition">
        Open
      </button>
    </motion.div>
  );
}

export default DashboardCard;