// ChatPanel.tsx
import React, { useState } from 'react';

type Props = {
  onSend: (text: string) => Promise<void>;
  isProcessing: boolean;
};

export default function ChatPanel({ onSend, isProcessing }: Props) {
  const [text, setText] = useState('');

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) return;
    await onSend(text.trim());
    setText('');
  };

  return (
    <form onSubmit={submit} style={{display:'flex', gap:8, alignItems:'center'}}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="اكتب رسالة للشخصية..."
        style={{flex:1, padding:8}}
      />
      <button type="submit" disabled={isProcessing}>
        {isProcessing ? 'جارٍ...' : 'أرسل'}
      </button>
    </form>
  );
}
