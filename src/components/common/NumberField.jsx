import React from 'react';

// خانة أرقام تحل مشكل الصفر التلقائي: تعرض حقلاً فارغاً بدل "0"،
// وتحذف أي صفر زائد في البداية فور كتابة رقم جديد، وتحدد كل النص عند التركيز
// لكي تُستبدل الكتابة السابقة مباشرة دون الحاجة لحذفها يدوياً.
export default function NumberField({ value, onChange, min, max, placeholder = '0', className = '' }) {
  const display = value === 0 || value === '' || value === undefined || value === null ? '' : String(value);

  const handleChange = (e) => {
    const cleaned = e.target.value.replace(/^0+(?=\d)/, '');
    if (cleaned === '') {
      onChange(0);
      return;
    }
    const num = Number(cleaned);
    if (!Number.isNaN(num)) onChange(num);
  };

  return (
    <input
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={display}
      placeholder={placeholder}
      onFocus={(e) => e.target.select()}
      onChange={handleChange}
      className={className}
    />
  );
}
