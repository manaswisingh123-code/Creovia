const router = require("express").Router();
const { GoogleGenAI } = require("@google/genai");
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;
const MODEL = "gemini-3.5-flash-lite";

async function generate(information, prompt) {
  if (!ai) throw new Error("GEMINI_API_KEY is not configured in backend/.env.");
  const response = await ai.models.generateContent({ model: MODEL, contents: `${prompt}\n\nUser information:\n${information.trim()}` });
  if (!response.text || !response.text.trim()) throw new Error("AI returned an empty response.");
  return response.text.trim();
}
function validate(req, res) {
  const information = req.body && req.body.information;
  if (typeof information !== "string" || !information.trim()) { res.status(400).json({ error:"Please enter some information first." }); return null; }
  if (information.length > 2000) { res.status(400).json({ error:"Please keep your information under 2000 characters." }); return null; }
  return information;
}
router.post("/generate-about", async (req, res) => {
  const information = validate(req, res); if (!information) return;
  try {
    const result = await generate(information, "Write a polished first-person About Me paragraph for a student or professional portfolio, around 40-60 words. Use only supplied facts; do not invent credentials, experience or achievements. Return only the paragraph.");
    res.json({ result: result.replace(/^About Me:\s*/i, "").trim() });
  } catch (error) { console.error("About generation error:", error.message); res.status(502).json({ error:error.message || "AI generation failed. Check the API key and backend logs." }); }
});
router.post("/generate-project", async (req, res) => {
  const information = validate(req, res); if (!information) return;
  try {
    const result = await generate(information, "Convert the project information into concise professional portfolio project descriptions. Keep separate projects separate, preserve provided project names and technologies, and do not invent features or results. Return plain text only, with each project numbered and a short 2-3 sentence description.");
    res.json({ result });
  } catch (error) { console.error("Project generation error:", error.message); res.status(502).json({ error:error.message || "AI generation failed. Check the API key and backend logs." }); }
});
module.exports = router;