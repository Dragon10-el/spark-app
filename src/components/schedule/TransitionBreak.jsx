import React, { useState, useEffect, useRef } from 'react';
import { Coffee, X } from 'lucide-react';
import { playGentleChime } from '../../utils/sound.js';

// استراحة انتقالية بين مهمتين في الجدول اليومي - مختلفة عن استراحة المؤقت الداخلية للمهمة:
// اختيارية، مستقلة، ويحدد المستخدم مدتها في كل مرة قبل بدء المهمة التالية.
export default function TransitionBreak() {
  const [active, setActive] = useState(false);
  const [minutes, setMinutes] = useState(5);
  const [remaining, setRemaining] = useState(5 * 60);
  const [done, setDone] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(intervalRef.current);
          playGentleChime();
          setActive(false);
          setDone(true);
          setTimeout(() => setDone(false), 4000);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [active]);

  const start = () => {
    setRemaining(minutes * 60);
    setActive(true);
  };

  const cancel = () => setActive(false);

  const format = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  if (done) {
    return (
      <div className="flex items-center justify-center gap-2 py-3 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
        ✅ انتهت الاستراحة الانتقالية، جاهز للمهمة التالية
      </div>
    );
  }

  if (active) {
    return (
      <div className="flex items-center justify-center gap-3 py-3 bg-sky-50 dark:bg-sky-500/10 rounded-xl my-2">
        <span className="text-sm text-sky-600 dark:text-sky-400 font-mono font-bold" dir="ltr">{format(remaining)}</span>
        <span className="text-xs text-sky-500">استراحة انتقالية جارية</span>
        <button onClick={cancel} className="text-sky-400 hover:text-sky-600" aria-label="إلغاء الاستراحة">
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2 py-2 my-1">
      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
      <input
        type="number" min={1} max={30}
        value={minutes}
        onChange={(e) => setMinutes(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
        className="w-12 text-center border border-gray-200 dark:border-gray-700 rounded-lg py-1 text-xs bg-transparent"
      />
      <span className="text-xs text-gray-400">د</span>
      <button
        onClick={start}
        className="flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 px-3 py-1.5 rounded-full whitespace-nowrap"
      >
        <Coffee size={13} /> استراحة انتقالية
      </button>
      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
    </div>
  );
}
