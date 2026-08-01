import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaRobot, FaArrowRight } from "react-icons/fa";

function CTA() {
  return (
    <section className="py-24">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl overflow-hidden text-center p-16"
          style={{
            background:
              "linear-gradient(135deg, rgba(6,182,212,0.15) 0%, rgba(59,130,246,0.12) 50%, rgba(139,92,246,0.15) 100%)",
            border: "1px solid rgba(6,182,212,0.25)",
          }}
        >
          {/* Background orbs */}
          <div
            className="absolute top-0 left-1/4 w-64 h-64 rounded-full blur-3xl opacity-20"
            style={{ background: "radial-gradient(circle, #06b6d4, transparent)" }}
          />
          <div
            className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-20"
            style={{ background: "radial-gradient(circle, #8b5cf6, transparent)" }}
          />

          <div className="relative z-10">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-8"
              style={{
                background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                boxShadow: "0 8px 30px rgba(6,182,212,0.4)",
              }}
            >
              <FaRobot className="text-white" />
            </div>

            <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
              Start Your Health Journey
              <br />
              <span
                style={{
                  background: "linear-gradient(135deg, #06b6d4, #3b82f6, #8b5cf6)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Today — It's Free
              </span>
            </h2>

            <p className="text-slate-400 text-lg max-w-xl mx-auto mb-10">
              Join 500,000+ people already using MediAssist AI to take control of their health.
              No credit card required. Cancel anytime.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="group inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl text-lg font-bold text-white transition-all duration-300 hover:scale-105"
                style={{
                  background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                  boxShadow: "0 8px 30px rgba(6,182,212,0.4)",
                }}
              >
                <FaRobot />
                Create Free Account
                <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl text-lg font-semibold transition-all duration-300"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "#94a3b8",
                }}
              >
                Sign In Instead
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default CTA;
