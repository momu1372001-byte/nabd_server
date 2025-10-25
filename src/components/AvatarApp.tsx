// AvatarApp.tsx
import React, { useState } from 'react';
import AvatarPicker from './AvatarPicker';
import ChatPanel from './ChatPanel';

export default function AvatarApp() {
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // 1) رفع الملف للسيرفر -> السيرفر يرفع لـ D-ID ويحوّل الاستجابة
  const handleFileSelected = async (file: File) => {
    const form = new FormData();
    form.append('image', file, file.name);

    setIsProcessing(true);
    try {
      const resp = await fetch('http://localhost:3001/api/avatar/upload', {
        method: 'POST',
        body: form
      });
      const json = await resp.json();
      if (!json.success || !json.d_id) throw new Error('upload failed');

      // d_id from server --> قد يحتوي id أو url
      const did = json.d_id;
      // مثال: did.id = "img_xxx"
      setSelectedImageId(did.id || null);

      // إذا كانت هناك url صالحة استخدمها للعرض (قد تكون s3 path أو similar)
      // D-ID قد يرجع url أو سطر s3:// .. إذا كان s3:// قد تحتاج لتحويل أو استخراج public URL
      if (did.url) {
        setSelectedImageUrl(did.url);
      } else if (did.result_url) {
        setSelectedImageUrl(did.result_url);
      } else {
        // إن لم توجد URL عامة يمكنك استخراج source_url لاحقًا أو عرض صورة محلية
        setSelectedImageUrl(null);
      }
    } catch (err) {
      console.error(err);
      alert('فشل رفع الصورة: ' + (err.message || err));
    } finally {
      setIsProcessing(false);
    }
  };

  // 2) إرسال نص لتوليد فيديو via /api/talk/create
  const handleSend = async (text: string) => {
    if (!selectedImageId) return alert('الرجاء رفع أو اختيار صورة أولاً');

    setIsProcessing(true);
    setVideoUrl(null);
    try {
      const resp = await fetch('http://localhost:3001/api/talk/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, image_id: selectedImageId })
      });
      const json = await resp.json();
      if (!json.success || !json.talk || !json.talk.id) throw new Error('talk create failed');

      const talkId = json.talk.id;

      // Polling: تابع حالة الحديث حتى يكتمل (مثال بسيط كل 2 ثواني)
      let status = null;
      for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 2000));
        const sresp = await fetch(`http://localhost:3001/api/talk/status/${talkId}`);
        const sjson = await sresp.json();
        if (!sjson.success) throw new Error('status check failed');
        status = sjson.talk;
        if (status.status === 'done' && status.result_url) {
          setVideoUrl(status.result_url);
          break;
        } else if (status.status === 'failed') {
          throw new Error('d-id failed to process the talk');
        }
      }

      if (!videoUrl && (!status || !status.result_url)) {
        alert('لم يكتمل المعالجة بعد. حاول الانتظار أو تحقق من السيرفر.');
      }
    } catch (err) {
      console.error(err);
      alert('فشل إنشاء الفيديو: ' + (err.message || err));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{padding:20}}>
      <h2>تجربة الأفاتار التفاعلي</h2>

      <section style={{marginTop:16}}>
        <h3>1) اختر أو ارفع صورة الأفاتار</h3>
        <AvatarPicker onFileSelected={handleFileSelected} />
        {selectedImageId && <p>Image ID: {selectedImageId}</p>}
        {selectedImageUrl && (
          <img src={selectedImageUrl} alt="avatar" style={{width:120, height:120, borderRadius:999, marginTop:8}} />
        )}
      </section>

      <section style={{marginTop:20}}>
        <h3>2) تحدث مع الأفاتار</h3>
        <ChatPanel onSend={handleSend} isProcessing={isProcessing} />
      </section>

      <section style={{marginTop:20}}>
        <h3>نتيجة الفيديو</h3>
        {isProcessing && <p>جارٍ المعالجة...</p>}
        {videoUrl && (
          <video src={videoUrl} controls autoPlay style={{width:360, borderRadius:8}} />
        )}
      </section>
    </div>
  );
}
