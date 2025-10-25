export const generateImage = async (prompt: string): Promise<string | null> => {
  try {
    const res = await fetch("http://localhost:3001/api/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("❌ Backend error:", errText);
      return null;
    }

    const data = await res.json();
    return data.image || null;
  } catch (err) {
    console.error("generateImage error:", err);
    return null;
  }
};
