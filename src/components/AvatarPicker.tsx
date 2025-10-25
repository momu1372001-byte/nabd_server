// AvatarPicker.tsx
import React from 'react';

type Props = {
  onFileSelected: (file: File) => void;
};

export default function AvatarPicker({ onFileSelected }: Props) {
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <div>
      <label style={{display: 'block', marginBottom: 8}}>اختر صورة من جهازك:</label>
      <input type="file" accept="image/*" onChange={onChange} />
      <p style={{marginTop: 10, color: '#666', fontSize: 13}}>
        يمكنك استخدام الكاميرا على الهاتف عبر Capacitor Camera (سنضيف ذلك لاحقًا).
      </p>
    </div>
  );
}
