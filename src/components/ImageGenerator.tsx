import React, { useState } from "react";
// صح — نقطتين ثم slash
import { generateImage } from "../services/geminiImageService";

const ImageGenerator = () => {
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    const img = await generateImage(prompt);
    setImageUrl(img);
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-xl font-semibold mb-4">🖼️ توليد صورة باستخدام Gemini</h2>
      <input
        type="text"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="اكتب وصف الصورة..."
        className="border w-full p-2 rounded mb-4"
      />
      <button
        onClick={handleGenerate}
        className="bg-blue-600 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "⏳ جاري التوليد..." : "✨ توليد الصورة"}
      </button>
      {imageUrl && (
        <div className="mt-4">
          <img
            src={`data:image/png;base64,${imageUrl}`}
            alt="Generated"
            className="rounded shadow"
          />
        </div>
      )}
    </div>
  );
};

export default ImageGenerator;
