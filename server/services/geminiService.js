/**
 * geminiService.js — Google Gemini AI Integration
 *
 * symptomChecker: Accepts any symptom text (predefined or custom)
 * and returns a structured medical analysis.
 */
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const symptomChecker = async (symptoms) => {
  const prompt = `You are a helpful AI Healthcare Assistant providing medical information.

A user has reported the following symptoms:
${symptoms}

Please provide a detailed medical analysis in EXACTLY this format with these EXACT section headers:

Possible Causes:
- List 3-5 likely medical conditions or causes that match these symptoms
- Be specific and medically accurate
- Include both common and less obvious possibilities

Home Care:
- List 4-6 practical home care steps the user can take immediately
- Include specific remedies, rest, hydration, diet changes as relevant
- Be actionable and clear

When to Visit Doctor:
- List 3-5 specific warning signs or situations requiring a doctor visit
- Include timeframes (e.g., "if symptoms persist beyond 3 days")
- Be clear about urgency levels

Emergency Warning Signs:
- List 3-4 critical symptoms that require IMMEDIATE emergency care
- Only include genuinely emergency-level signs related to these symptoms

Disclaimer:
This information is for educational purposes only and does not constitute medical advice. Always consult a qualified healthcare professional for proper diagnosis and treatment.

Important: Use the exact section headers above. Start each point with a dash (-). Be thorough and medically accurate. Analyze ALL symptoms provided together, including any custom or unusual symptoms.`;

  // Try models in order of preference — gemini-flash-latest is confirmed working
  const MODELS = ["gemini-flash-latest", "gemini-2.0-flash", "gemini-1.5-flash"];
  let response;
  let lastError;
  for (const model of MODELS) {
    try {
      response = await ai.models.generateContent({ model, contents: prompt });
      break; // success
    } catch (err) {
      console.warn(`[AI] Model "${model}" failed: ${err.message?.substring(0, 80)}`);
      lastError = err;
    }
  }
  if (!response) throw lastError;

  return response.text;
};

module.exports = {
  symptomChecker,
};