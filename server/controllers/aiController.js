const { symptomChecker } = require("../services/geminiService");

const checkSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms) {
      return res.status(400).json({
        success: false,
        message: "Symptoms are required",
      });
    }

    const response = await symptomChecker(symptoms);

    res.status(200).json({
      success: true,
      response,
    });

  } catch (error) {
    console.error("AI Controller Error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  checkSymptoms,
};