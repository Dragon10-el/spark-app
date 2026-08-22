import React from 'react';
import { useApp } from '../../context/AppContext.jsx';

const LEAVES = ['🍁', '🍂', '🍃'];

// تأثير تساقط أوراق ملونة قصير، يظهر فقط عند إنهاء مهمة واحدة بحالة "مكتملة"
export default function FallingLeaves() {
  const { celebrateTask } = useApp();
  if (!celebrateTask) return null;

  const pieces = Array.from({ length: 24 });

  return (
    <div className="pointer-events-none fixed inset-0 z-[96] overflow-hidden">
      {pieces.map((_, i) => (
        <span
          key={i}
          className="absolute top-[-30px] text-2xl animate-leaf-fall"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 0.5}s`,
            animationDuration: `${2 + Math.random() * 1.2}s`,
          }}
        >
          {LEAVES[i % LEAVES.length]}
        </span>
      ))}
    </div>
  );
}
