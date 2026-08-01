import { motion } from "framer-motion";
import { FaStar, FaQuoteLeft } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

const testimonials = [
  {
    name: "Dr. Priya Singh",
    role: "Cardiologist, AIIMS New Delhi",
    initials: "PS",
    color: "#06b6d4",
    rating: 5,
    text: "MediAssist AI ने मेरे मरीज़ों की health management को बदल दिया है। AI accuracy remarkable है — इसने एक मरीज़ के symptoms में early-stage hypertension detect किया जो सामान्य check-up में नज़रअंदाज़ हो जाता।",
  },
  {
    name: "Arjun Verma",
    role: "Software Engineer, Bengaluru, 28",
    initials: "AV",
    color: "#8b5cf6",
    rating: 5,
    text: "I used to forget my blood pressure medications constantly. MediAssist's smart reminders and health dashboard have completely transformed my daily health routine. My doctor at Apollo Hospitals is genuinely impressed.",
  },
  {
    name: "Kavitha Nair",
    role: "Hospital Administrator, Kokilaben Hospital",
    initials: "KN",
    color: "#22c55e",
    rating: 5,
    text: "Implementing MediAssist AI across our Mumbai clinic network reduced unnecessary OPD visits by 30%. The symptom checker alone has saved countless hours and lakhs of rupees in unnecessary consultations.",
  },
  {
    name: "Rajesh Kumar",
    role: "Fitness Trainer & Diabetic, Hyderabad",
    initials: "RK",
    color: "#f97316",
    rating: 5,
    text: "Diabetes manage करना stress-full था, but MediAssist ने इसे आसान बना दिया। Health tracking और AI insights ने मुझे पिछले 8 महीनों से near-perfect glucose levels बनाए रखने में मदद की।",
  },
  {
    name: "Dr. Ananya Sharma",
    role: "General Physician, Fortis Hospital, Delhi",
    initials: "AS",
    color: "#ec4899",
    rating: 5,
    text: "The reports feature is outstanding. When patients come in with their MediAssist health history, I can diagnose faster and more accurately. This is the future of patient care in India.",
  },
  {
    name: "Sunita Agarwal",
    role: "Retired Teacher, 65, Jaipur",
    initials: "SA",
    color: "#3b82f6",
    rating: 5,
    text: "पहले AI healthcare पर भरोसा नहीं था, लेकिन MediAssist बहुत आसान है। मेरे पोते-पोतियों ने set up किया और अब मैं हर सुबह अपने health stats check करती हूँ — जैसे phone में doctor हो!",
  },
];

function Testimonials() {
  return (
    <section id="testimonials" className="py-28">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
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
            <span className="text-cyan-300 text-sm font-semibold">What People Say</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-white mb-4"
          >
            Loved by{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #06b6d4, #8b5cf6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Patients & Doctors
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-lg max-w-xl mx-auto"
          >
            Join over 5,00,000 people across India who have transformed their health journey with MediAssist AI.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="rounded-3xl p-6 flex flex-col gap-4"
              style={{
                background: "rgba(15,23,42,0.85)",
                border: "1px solid rgba(30,58,138,0.3)",
              }}
            >
              <FaQuoteLeft className="text-cyan-500/40 text-2xl" />
              <p className="text-slate-300 leading-relaxed text-sm flex-1">{t.text}</p>
              <div className="flex items-center gap-1 mb-1">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <FaStar key={j} className="text-amber-400 text-sm" />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}99)` }}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{t.name}</p>
                  <p className="text-slate-500 text-xs">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
