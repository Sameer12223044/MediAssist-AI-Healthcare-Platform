import { motion } from "framer-motion";

function StatsCard({ title, value, icon, color }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg transition"
    >
      <div className="flex items-center justify-between">

        <div>

          <p className="text-slate-400 text-sm">
            {title}
          </p>

          <h2 className="text-4xl font-bold text-white mt-3">
            {value}
          </h2>

        </div>

        <div className={`text-4xl ${color}`}>
          {icon}
        </div>

      </div>
    </motion.div>
  );
}

export default StatsCard;