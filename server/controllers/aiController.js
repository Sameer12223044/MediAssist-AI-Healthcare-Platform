/**
 * aiController.js — AI Symptom Checker Controller
 *
 * Accepts a string of symptoms (any format, predefined or custom),
 * forwards to Gemini AI, and returns structured medical analysis.
 */
const { symptomChecker } = require("../services/geminiService");

const checkSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body;

    // Validate input
    if (!symptoms) {
      return res.status(400).json({
        success: false,
        message: "Symptoms are required",
      });
    }

    const symptomText = typeof symptoms === "string"
      ? symptoms.trim()
      : Array.isArray(symptoms)
        ? symptoms.join(", ")
        : String(symptoms).trim();

    if (!symptomText) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one symptom",
      });
    }

    // Log for monitoring (no PII stored)
    const symptomCount = symptomText.split("\n").filter(l => l.trim()).length;
    console.log(`[AI] Symptom check: ${symptomCount} symptom(s) from user ${req.user?.id || "unknown"}`);

    const response = await symptomChecker(symptomText);

    res.status(200).json({
      success: true,
      response,
    });

  } catch (error) {
    console.error("AI Controller Error:", error.message);

    // Handle Gemini-specific errors
    if (error.message?.includes("API_KEY") || error.message?.includes("API key")) {
      return res.status(500).json({
        success: false,
        message: "AI service configuration error. Please contact support.",
      });
    }

    if (error.message?.includes("quota") || error.message?.includes("RESOURCE_EXHAUSTED")) {
      return res.status(429).json({
        success: false,
        message: "AI service rate limit reached. Please wait a moment and try again.",
      });
    }

    if (error.message?.includes("not found") || error.message?.includes("404")) {
      return res.status(500).json({
        success: false,
        message: "AI model unavailable. Please try again.",
      });
    }

    res.status(500).json({
      success: false,
      message: "AI analysis failed. Please try again.",
    });
  }
};

module.exports = {
  checkSymptoms,
};