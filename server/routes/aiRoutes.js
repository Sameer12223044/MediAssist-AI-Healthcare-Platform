const express = require("express");

const router = express.Router();

const { checkSymptoms } = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

// Protected AI Route
router.post("/symptom-check", authMiddleware, checkSymptoms);

module.exports = router;