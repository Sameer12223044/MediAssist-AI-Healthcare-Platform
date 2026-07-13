import { motion } from "framer-motion";
import { FaRobot } from "react-icons/fa";

function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-700 p-8 lg:p-10"
    >
      {/* Glow */}
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl"></div>

      <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">

        {/* Left */}
        <div className="max-w-2xl">

          <p className="text-cyan-100 font-semibold tracking-wide">
            👋 Welcome Back
          </p>

          <h1 className="mt-3 text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            Hello, Sameer 👨‍💻
          </h1>

          <p className="mt-5 text-lg text-cyan-100 leading-8">
            Analyze symptoms using AI, manage medicines,
            track health reports and monitor your wellness
            from one intelligent dashboard.
          </p>

          <button className="mt-8 rounded-xl bg-white px-6 py-3 font-semibold text-cyan-700 transition hover:scale-105">
            Start AI Check
          </button>

        </div>

        {/* Right */}
        <div className="flex h-44 w-44 items-center justify-center rounded-full bg-white/10 backdrop-blur-xl">

          <FaRobot className="text-7xl text-white" />

        </div>

      </div>

    </motion.section>
  );
}

export default Hero;