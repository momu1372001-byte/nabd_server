import express from "express";
import OpenAI from "openai";

const router = express.Router();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// helper لبناء system prompt حسب مستوى التفصيل واللغة
function buildSystemPrompt(isEnglish, detailLevel) {
  const baseEnglish = `You are Nabd, a helpful and polite assistant. Detect the user's language and always reply in that language.`;
  const baseArabic = `أنت نبض، مساعد ذكي ودود. اكتشف لغة المستخدم ورد بنفس اللغة المتحدث بها.`;

  const detailInstructionsEnglish = {
    short: `Answer concisely in 1-2 sentences.`,
    normal: `Provide a clear answer with 3-6 sentences and one brief example if appropriate.`,
    detailed: `Provide a thorough, step-by-step answer. Include examples, edge-cases, and a short summary at the end. Use bullet points where helpful.`
  };

  const detailInstructionsArabic = {
    short: `أجب بإيجاز في جملة أو جملتين.`,
    normal: `قدّم إجابة واضحة في 3-6 جمل ومثال واحد موجز إن أمكن.`,
    detailed: `قدّم إجابة مفصلة خطوة بخطوة. ضمّن أمثلة، حالات خاصة، وخلاصة قصيرة في النهاية. استخدم نقاطاً مرتّبة حيث يلزم.`
  };

  if (isEnglish) {
    return `${baseEnglish} ${detailInstructionsEnglish[detailLevel || "normal"]}`;
  } else {
    return `${baseArabic} ${detailInstructionsArabic[detailLevel || "normal"]}`;
  }
}

// simple language detector (improves robustness)
function detectEnglish(text) {
  // لو فيها أحرف عربية، نعتبرها غير إنجليزية
  const arabic = /[\u0600-\u06FF]/;
  return !arabic.test(text);
}

router.post("/chat", async (req, res) => {
  try {
    const { message, detailLevel } = req.body; // detailLevel: 'short'|'normal'|'detailed'
    if (!message) return res.status(400).json({ error: "الرسالة فارغة" });

    const isEnglish = detectEnglish(message);
    const systemPrompt = buildSystemPrompt(isEnglish, detailLevel || "normal");

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini", // لو متاح عندك موديل أقوى استخدمه
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      temperature: 0.2,
      max_tokens: 800,
      top_p: 0.95,
      frequency_penalty: 0.0,
      presence_penalty: 0.0,
    });

    const reply = completion.choices[0].message.content;
    res.json({ reply });
  } catch (error) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: "حدث خطأ أثناء الاتصال بـ OpenAI" });
  }
});

export default router;
