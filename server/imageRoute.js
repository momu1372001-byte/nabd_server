import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

router.post("/generate-image", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "يرجى إرسال نص التوليد (prompt)." });
    }

    const GEMINI_KEY = process.env.GEMINI_API_KEY;
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0:generateImage?key=${GEMINI_KEY}`;

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: { text: prompt } }),
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("❌ خطأ أثناء توليد الصورة:", error);
    res.status(500).json({ error: "حدث خطأ أثناء توليد الصورة." });
  }
});

export default router;
