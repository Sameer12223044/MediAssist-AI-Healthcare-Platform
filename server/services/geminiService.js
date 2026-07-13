const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const symptomChecker = async (symptoms) => {

  const prompt = `
You are an AI Healthcare Assistant.

Symptoms:
${symptoms}

Give response in this format:

Possible Causes:
Home Care:
When to Visit Doctor:
Emergency Warning Signs:
Disclaimer:
`;

  const response = await ai.models.generateContent({
    model: "gemini-flash-latest",
    contents: prompt,
  });

  return response.text;
};

module.exports = {
  symptomChecker,
};