import React, { useEffect, useState } from "react";

type Avatar = { id: string; name: string };

export default function VideoGenerator() {
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [selectedAvatar, setSelectedAvatar] = useState<string>("");
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // جلب قائمة الأفاتار من السيرفر
    fetch("http://localhost:3001/api/avatars")
      .then((r) => r.json())
      .then((data) => {
        setAvatars(data);
        if (data.length > 0) setSelectedAvatar(data[0].id);
      })
      .catch((e) => {
        console.error("Failed to load avatars", e);
        setError("فشل جلب قائمة الأفاتار. تأكد من تشغيل السيرفر.");
      });
  }, []);

  // وظيفة تشغيل poll للحصول على result_url
  const pollForResult = async (id: string) => {
    const maxRetries = 30; // حاول حتى 30 مرة
    const delayMs = 2000; // كل 2 ثانية
    for (let i = 0; i < maxRetries; i++) {
      try {
        const resp = await fetch(`http://localhost:3001/api/avatar/${id}`);
        const data = await resp.json();
        if (data.result_url) {
          return data.result_url;
        }
        // إن لم يكن جاهز، انتظار ثم إعادة المحاولة
      } catch (e) {
        console.error("poll error:", e);
      }
      await new Promise((r) => setTimeout(r, delayMs));
    }
    throw new Error("Timeout: الفيديو لم يصبح جاهز خلال الفترة المتوقعة");
  };

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError("أدخل نصًا لإنشاء الفيديو.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setVideoUrl(null);
    setJobId(null);

    try {
      const resp = await fetch("http://localhost:3001/api/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, avatarId: selectedAvatar }),
      });

      const data = await resp.json();
      // data قد يحتوي على id مباشرة أو داخل data.id
      const id = data.id || data.job_id || data?.id?.toString?.();
      if (!id) {
        setError("لم نستطع الحصول على معرف الفيديو من السيرفر.");
        setIsLoading(false);
        return;
      }

      setJobId(id);

      // الآن نبدأ polling حتى نحصل على result_url
      const url = await pollForResult(id);
      setVideoUrl(url);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "حدث خطأ غير معروف.");
    } finally {
      setIsLoading(false);
    }
  };

  // رفع ملف صوتي لاستخدام /api/voice-avatar
  const handleUploadVoice = async (file: File | null) => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    setVideoUrl(null);
    try {
      const form = new FormData();
      form.append("audio", file);
      const resp = await fetch("http://localhost:3001/api/voice-avatar", {
        method: "POST",
        body: form,
      });
      const data = await resp.json();
      // api يرجع did data داخل data.did أو وغير ذلك
      // لو رجعنا didData في data.did فابحث عن data.did.id وابدأ poll
      const didId = data.did?.id || data.did?.job_id || data.id;
      if (didId) {
        const url = await pollForResult(didId);
        setVideoUrl(url);
      } else if (data.result_url) {
        setVideoUrl(data.result_url);
      } else {
        setError("لم يتم إنشاء فيديو من الصوت.");
      }
    } catch (e: any) {
      console.error("voice upload error", e);
      setError(e.message || "خطأ عند رفع الصوت.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-xl font-bold mb-4">AI Avatar Video</h2>

      {error && <div className="text-red-600 mb-3">{error}</div>}

      <label className="block mb-2">اختر الأفاتار:</label>
      <select
        value={selectedAvatar}
        onChange={(e) => setSelectedAvatar(e.target.value)}
        className="border p-2 rounded mb-4"
      >
        {avatars.map((a) => (
          <option value={a.id} key={a.id}>
            {a.name} ({a.id})
          </option>
        ))}
      </select>

      <label className="block mb-2">اكتب النص:</label>
      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full border p-2 rounded mb-3"
      />

      <div className="flex gap-2 mb-4">
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          {isLoading ? "جاري الإنشاء..." : "أنشئ فيديو"}
        </button>

        <label className="px-4 py-2 bg-gray-200 rounded cursor-pointer">
          رفع صوت (Voice → Avatar)
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => handleUploadVoice(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>
      </div>

      {jobId && <div className="text-sm mb-2">معرّف العمل: {jobId}</div>}

      {videoUrl ? (
        <div>
          <h3 className="font-semibold mb-2">الفيديو:</h3>
          <video controls src={videoUrl} className="w-full rounded" />
        </div>
      ) : (
        <div className="text-sm text-gray-500">لا يوجد فيديو بعد.</div>
      )}
    </div>
  );
}
