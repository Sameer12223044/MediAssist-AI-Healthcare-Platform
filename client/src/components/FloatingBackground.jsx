import { motion } from "framer-motion";

function FloatingBackground() {
  return (
    <>
      <motion.div
        animate={{ y: [0, 40, 0], x: [0, 20, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-cyan-500/20 blur-3xl"
      />

      <motion.div
        animate={{ y: [20, -20, 20], x: [0, -20, 0] }}
        transition={{ duration: 10, repeat: Infinity }}
        className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl"
      />
    </>
  );
}

export default FloatingBackground;