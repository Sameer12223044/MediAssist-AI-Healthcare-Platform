/**
 * authController.js — Simplified Authentication (No Email Verification)
 *
 * Routes:
 *   POST /api/auth/register  — Register immediately, no OTP
 *   POST /api/auth/login     — Standard login
 *   GET  /api/auth/profile   — Protected: get logged-in user
 */

const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const User   = require("../models/User");

/* ── Helper: issue JWT ───────────────────────────────────────────── */
function issueToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

/* ════════════════════════════════════════════════════════════════════
   POST /api/auth/register
   - Validates name / email / password
   - Rejects duplicate emails
   - Hashes password with bcrypt (cost 12)
   - Creates verified user immediately — no OTP, no email sent
   - Returns 201 with success message → frontend redirects to /login
════════════════════════════════════════════════════════════════════ */
const registerUser = async (req, res) => {
  try {
    const { name, email, password, age, gender } = req.body;

    /* ── Input validation ─────────────────────────────────────────── */
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 2 characters.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // RFC-compliant email format check
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    /* ── Duplicate email check ────────────────────────────────────── */
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists. Please log in instead.",
      });
    }

    /* ── Hash password + create user ─────────────────────────────── */
    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name:          name.trim(),
      email:         normalizedEmail,
      password:      hashedPassword,
      age:           age    || null,
      gender:        gender || null,
      emailVerified: true,   // No email verification required
      isActive:      true,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully. Please log in.",
    });

  } catch (error) {
    console.error("registerUser error:", error);
    return res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
};

/* ════════════════════════════════════════════════════════════════════
   POST /api/auth/login
   - Validates email + password
   - Returns JWT + user object on success
════════════════════════════════════════════════════════════════════ */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        success:  false,
        notFound: true,
        message:  "No account found with this email address.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success:       false,
        wrongPassword: true,
        message:       "Incorrect email or password.",
      });
    }

    const token = issueToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id:     user._id,
        name:   user.name,
        email:  user.email,
        age:    user.age,
        gender: user.gender,
      },
    });

  } catch (error) {
    console.error("loginUser error:", error);
    return res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
};

/* ════════════════════════════════════════════════════════════════════
   GET /api/auth/profile  (protected — requires JWT)
════════════════════════════════════════════════════════════════════ */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("getProfile error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = { registerUser, loginUser, getProfile };