import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { FlameSVG } from '../dashboard/FlameSection.jsx';

const MESSAGES = [
  'أحسنت! أنجزت كل مهامك اليوم 🎉',
  'يوم مثالي، استمر على هذا الزخم 🔥',
  'إنجاز رائع، أنت في القمة اليوم ✨',
  'كل مهام اليوم مكتملة، هذا انضباط حقيقي 💪',
  'شعلتك ملتهبة بالكامل اليوم، عمل استثنائي 🔥',
  'يوم كهذا يستحق الاحتفال، أحسنت فعلاً 🏆',
  'صفّرت قائمة اليوم بالكامل، أنت في أفضل حالاتك 🌟',
];

function ConfettiField() {
  const pieces = Array.from({ length: 60 });
  const colors = ['#f97316', '#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#facc15'];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((_, i) => (
        <span
          key={i}
          className="absolute top-[-10px] w-2.5 h-3.5 rounded-sm animate-confetti-fall"
          style={{
            left: `${Math.random() * 100}%`,
            backgroundColor: colors[i % colors.length],
            animationDelay: `${Math.random() * 0.8}s`,
            animationDuration: `${2.2 + Math.random() * 1.6}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function DailyCelebrationOverlay() {
  const { celebrateDay, dismissDayCelebration } = useApp();
  const [message] = useState(() => MESSAGES[Math.floor(Math.random() * MESSAGES.length)]);

  // إغلاق تلقائي بعد أقل من 10 ثوانٍ (نستعملها هنا كإجراء احتياطي، والإغلاق الأساسي يتم من AppContext)
  useEffect(() => {
    if (!celebrateDay) return undefined;
    const t = setTimeout(dismissDayCelebration, 6000);
    return () => clearTimeout(t);
  }, [celebrateDay, dismissDayCelebration]);

  if (!celebrateDay) return null;

  return (
    <div
      className="fixed inset-0 z-[110] bg-gradient-to-b from-orange-500/95 via-amber-500/90 to-orange-600/95 flex flex-col items-center justify-center text-center px-6 animate-fade-in"
      onClick={dismissDayCelebration}
    >
      <ConfettiField />
      <div className="relative scale-150 mb-8">
        <FlameSVG percent={100} sizeClass="w-32 h-32" />
      </div>
      <h2 className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow mb-2">{message}</h2>
      <p className="text-white/80 text-sm">اضغط في أي مكان للمتابعة</p>
    </div>
  );
}
