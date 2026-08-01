import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { HiSparkles } from "react-icons/hi2";

const stats = [
  { value: 500000, suffix: "+", label: "Active Users", sub: "Trust MediAssist AI" },
  { value: 98, suffix: "%", label: "AI Accuracy", sub: "Clinically validated" },
  { value: 10, suffix: "M+", label: "Medical Records", sub: "Training data" },
  { value: 24, suffix: "/7", label: "AI Availability", sub: "Always online" },
];

function Counter({ value, suffix, active }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return;
    const duration = 2000;
    const start = 0;
    const end = value;
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    const timer = setInterval(() => {
      current += increment;
      if (current >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [active, value]);

  const display = value >= 1000 ? (count / 1000).toFixed(count >= 1000 ? 0 : 1) + "K" : count;

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

function LandingStats() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="statistics" className="py-24" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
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
            <span className="text-cyan-300 text-sm font-semibold">By The Numbers</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-white mb-4"
          >
            Trusted by{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Millions
            </span>
          </motion.h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center p-8 rounded-3xl"
              style={{
                background: "rgba(15,23,42,0.8)",
                border: "1px solid rgba(6,182,212,0.15)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
              }}
            >
              <div
                className="text-4xl md:text-5xl font-black mb-2"
                style={{
                  background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                <Counter value={stat.value} suffix={stat.suffix} active={inView} />
              </div>
              <p className="text-white font-bold text-lg">{stat.label}</p>
              <p className="text-slate-500 text-sm mt-1">{stat.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingStats;
