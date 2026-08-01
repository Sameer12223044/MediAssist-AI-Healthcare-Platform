import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaChevronDown } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

const faqs = [
  {
    q: "Is MediAssist AI a replacement for a real doctor?",
    a: "No. MediAssist AI is designed to assist and educate, not replace professional medical care. Our AI provides preliminary symptom analysis and health insights, but we always recommend consulting a licensed healthcare professional for diagnosis and treatment.",
  },
  {
    q: "How accurate is the AI symptom checker?",
    a: "Our AI model achieves 98% accuracy in symptom classification, trained on over 10 million medical records and validated by a team of licensed physicians. However, accuracy varies by condition complexity, and we always provide confidence scores with each analysis.",
  },
  {
    q: "Is my health data private and secure?",
    a: "Absolutely. MediAssist AI is fully HIPAA compliant. We use AES-256 encryption for all stored data, TLS 1.3 for data in transit, and a zero-knowledge architecture meaning even our team cannot access your health records without your explicit consent.",
  },
  {
    q: "Can I connect MediAssist with my existing doctor?",
    a: "Yes! You can export your health reports as PDF or share them directly with your doctor via our secure sharing feature. We also support HL7 FHIR integration for connecting with major Electronic Health Record (EHR) systems.",
  },
  {
    q: "Is MediAssist AI free to use?",
    a: "MediAssist offers a generous free tier that includes basic symptom checking, medicine reminders, and health reports. Our premium plans unlock advanced AI analysis, unlimited history, telemedicine consultations, and priority support.",
  },
  {
    q: "Which devices and platforms are supported?",
    a: "MediAssist AI is available as a web app (all modern browsers), iOS app (App Store), and Android app (Play Store). Your data syncs seamlessly across all devices in real-time.",
  },
];

function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <section id="faq" className="py-28">
      <div className="max-w-3xl mx-auto px-6">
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
            <span className="text-cyan-300 text-sm font-semibold">Got Questions?</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-white"
          >
            Frequently Asked{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Questions
            </span>
          </motion.h2>
        </div>

        <div className="flex flex-col gap-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="rounded-2xl overflow-hidden"
              style={{
                background: open === i ? "rgba(6,182,212,0.05)" : "rgba(15,23,42,0.8)",
                border: open === i
                  ? "1px solid rgba(6,182,212,0.3)"
                  : "1px solid rgba(30,58,138,0.25)",
                transition: "all 0.3s ease",
              }}
            >
              <button
                className="w-full flex items-center justify-between px-6 py-5 text-left"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className="text-white font-semibold text-sm md:text-base pr-4">
                  {faq.q}
                </span>
                <motion.div
                  animate={{ rotate: open === i ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex-shrink-0"
                >
                  <FaChevronDown
                    className={open === i ? "text-cyan-400" : "text-slate-500"}
                  />
                </motion.div>
              </button>

              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-5">
                      <p className="text-slate-400 text-sm leading-relaxed">{faq.a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
