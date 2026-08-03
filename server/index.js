require("dotenv").config();

const express  = require("express");
const cors     = require("cors");
const connectDB = require("./config/db");
const { verifyEmailConfig } = require("./services/emailService");

const authRoutes = require("./routes/authRoutes");
const aiRoutes   = require("./routes/aiRoutes");

const app = express();

/* ── CORS ── allow the Vite dev server + any localhost origin ─────── */
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (curl, Postman, mobile apps)
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

/* ── Routes ─────────────────────────────────────────────────────── */
app.use("/api/auth", authRoutes);
app.use("/api/ai",   aiRoutes);

app.get("/", (_req, res) => res.json({
  status: "ok",
  message: "🚀 MediAssist AI Backend is Running",
  version: "2.0.0",
}));

/* ── Global error handler ────────────────────────────────────────── */
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, message: err.message || "Internal server error" });
});

/* ── Start: connect to DB first, THEN listen ─────────────────────── */
const PORT = process.env.PORT || 5000;

connectDB()
  .then(async () => {
    // Verify Gmail SMTP config on startup
    await verifyEmailConfig();

    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
      console.log(`📦 Environment: ${process.env.NODE_ENV || "development"}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to connect to MongoDB. Server will not start.", err.message);
    process.exit(1);
  });