import React from 'react';

export default function StarRating({ value = 0, onChange, size = 'text-2xl' }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange?.(n)}
          className={`${size} transition-transform hover:scale-110 ${n <= value ? 'text-amber-400' : 'text-gray-300'}`}
          aria-label={`${n} نجوم`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
