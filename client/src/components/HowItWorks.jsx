import { motion } from "framer-motion";
import { FaUserPlus, FaRobot, FaHeartbeat } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

const steps = [
  {
    step: "01",
    icon: <FaUserPlus />,
    color: "#06b6d4",
    title: "Create Your Account",
    description:
      "Sign up in seconds with your email. Set up your health profile with age, conditions, allergies, and medical history for personalized insights.",
  },
  {
    step: "02",
    icon: <FaRobot />,
    color: "#8b5cf6",
    title: "Describe Your Symptoms",
    description:
      "Tell our AI about how you feel. Our advanced model analyzes your symptoms against millions of medical cases and provides accurate diagnosis options.",
  },
  {
    step: "03",
    icon: <FaHeartbeat />,
    color: "#22c55e",
    title: "Get Personalized Care",
    description:
      "Receive personalized treatment recommendations, medicine schedules, nearby doctor suggestions, and ongoing health monitoring — all in one place.",
  },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 relative">
      {/* Background accent */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(6,182,212,0.06), transparent)",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
            style={{
              background: "rgba(6,182,212,0.1)",
              border: "1px solid rgba(6,182,212,0.25)",
            }}
          >
            <HiSparkles className="text-cyan-400 text-sm" />
            <span className="text-cyan-300 text-sm font-semibold">Simple 3-Step Process</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-white mb-4"
          >
            How{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #06b6d4, #8b5cf6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              MediAssist AI
            </span>{" "}
            Works
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-lg max-w-xl mx-auto"
          >
            Get started in minutes. No medical degree required — just describe how you feel.
          </motion.p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connecting line */}
          <div
            className="hidden md:block absolute top-16 left-1/3 right-1/3 h-px"
            style={{
              background:
                "linear-gradient(90deg, rgba(6,182,212,0.5) 0%, rgba(139,92,246,0.5) 50%, rgba(34,197,94,0.5) 100%)",
            }}
          />

          {steps.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              className="text-center relative"
            >
              {/* Step number ring */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div
                    className="w-32 h-32 rounded-full flex items-center justify-center text-4xl"
                    style={{
                      background: `radial-gradient(circle, ${step.color}20, transparent)`,
                      border: `2px solid ${step.color}40`,
                      color: step.color,
                      boxShadow: `0 0 40px ${step.color}30`,
                    }}
                  >
                    {step.icon}
                  </div>
                  <div
                    className="absolute -top-2 -right-2 w-9 h-9 rounded-full flex items-center justify-center text-xs font-black text-white"
                    style={{ background: `linear-gradient(135deg, ${step.color}, ${step.color}cc)` }}
                  >
                    {step.step}
                  </div>
                </div>
              </div>

              <h3 className="text-white font-bold text-xl mb-3">{step.title}</h3>
              <p className="text-slate-400 leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
