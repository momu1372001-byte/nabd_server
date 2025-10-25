// src/lib/openai.js
export async function chatWithOpenAI(message) {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    const data = await response.json();
    if (data.error) return data.error;
    return data.reply || "❌ لم يتم استلام رد من السيرفر.";
  } catch (error) {
    console.error("❌ خطأ أثناء الاتصال بالسيرفر:", error);
    return "⚠️ تعذر الاتصال بالسيرفر.";
  }
}
