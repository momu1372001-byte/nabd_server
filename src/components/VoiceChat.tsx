// src/components/VoiceChat.tsx
import React, { useRef, useState } from "react";

export default function VoiceChat() {
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        await sendAudio(blob);
        // stop tracks
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      console.error("Microphone permission error:", err);
      alert("تعذر الوصول إلى الميكروفون. تحقق من صلاحيات المتصفح.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const sendAudio = async (audioBlob: Blob) => {
    setLoading(true);
    setTranscript("");
    setReply("");
    try {
      const form = new FormData();
      // 'audio' اسم الحقل الذي ينتظره السيرفر
      form.append("audio", audioBlob, "recording.webm");

      const apiUrl = import.meta.env.VITE_API_URL || "";
      const resp = await fetch(`${apiUrl}/api/voice`, {

        method: "POST",
        body: form,
      });

      const data = await resp.json();
      if (!resp.ok) {
        console.error("Server error:", data);
        alert("حدث خطأ من الخادم: " + (data?.details?.error?.message || JSON.stringify(data)));
        setLoading(false);
        return;
      }

      setTranscript(data.transcript || "");
      setReply(data.reply || "");

      if (data.audioBase64) {
        // شغّل الصوت الناتج
        if (!audioRef.current) {
          audioRef.current = new Audio(data.audioBase64);
        } else {
          audioRef.current.src = data.audioBase64;
        }
        audioRef.current.play().catch((e) => console.error("Audio play error:", e));
      }
    } catch (err) {
      console.error("Error sending audio:", err);
      alert("خطأ في الاتصال بالخادم.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">🎙️ المحادثة الصوتية</h2>

      <div className="mb-4">
        <div className="flex gap-2">
          {!recording ? (
            <button
              onClick={startRecording}
              className="px-4 py-2 bg-green-500 text-white rounded"
              disabled={loading}
            >
              ابدأ التسجيل
            </button>
          ) : (
            <button onClick={stopRecording} className="px-4 py-2 bg-red-500 text-white rounded">
              أوقف التسجيل
            </button>
          )}

          <button
            onClick={() => {
              setTranscript("");
              setReply("");
            }}
            className="px-4 py-2 bg-gray-200 rounded"
          >
            تفريغ
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-2">
          {recording ? "التسجيل جارٍ..." : loading ? "معالجة..." : "اضغط ابدأ ثم تحدث بعد السماعة."}
        </p>
      </div>

      <div className="mb-4">
        <h3 className="font-medium">🔊 النص المكتوب (Transcription)</h3>
        <div className="mt-2 p-3 bg-gray-50 rounded">{transcript || <i>لا يوجد نص بعد</i>}</div>
      </div>

      <div className="mb-4">
        <h3 className="font-medium">💬 رد المساعد</h3>
        <div className="mt-2 p-3 bg-gray-50 rounded">{reply || <i>لا يوجد رد بعد</i>}</div>
      </div>
    </div>
  );
}
