import React from 'react';

// شعلة بشكل واقعي وعصري مستوحاة من شعار Spark، مع تعبئة تدريجية حسب النسبة
const FLAME_PATH =
  'M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.176 7.547 7.547 0 01-1.705-1.715.75.75 0 00-1.152-.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.313-1.172c.628.465 1.35.81 2.133 1.005a.75.75 0 00.933-.933 5.978 5.978 0 01-.34-1.936c0-.243.023-.482.066-.716.943.243 1.797.762 2.46 1.483a5.972 5.972 0 011.06 2.269z';

function Sparkle({ opacity }) {
  return (
    <g transform="translate(17.2,4.8) scale(0.11)" style={{ opacity, transition: 'opacity 0.6s ease' }}>
      <path
        d="M15 0 C16.5 8 18 9.5 26 11 C18 12.5 16.5 14 15 22 C13.5 14 12 12.5 4 11 C12 9.5 13.5 8 15 0Z"
        fill="url(#sparkleGradient)"
      />
    </g>
  );
}

// مكوّن الشعلة قابل لإعادة الاستعمال (الشاشة الرئيسية + شاشة احتفال إنجاز اليوم)
export function FlameSVG({ percent, sizeClass = 'w-36 h-36' }) {
  const fillRatio = Math.max(0.1, percent / 100); // نسبة ارتفاع التعبئة (حد أدنى بسيط لتبقى الشعلة مرئية)
  const glow = 0.25 + (percent / 100) * 0.65;

  return (
    <div className={`relative ${sizeClass}`}>
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <defs>
          <linearGradient id="flameGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#be123c" />
            <stop offset="35%" stopColor="#f97316" />
            <stop offset="70%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
          <linearGradient id="sparkleGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <clipPath id="flameShape">
            <path d={FLAME_PATH} />
          </clipPath>
        </defs>

        {/* الهيكل الفارغ (رمادي) */}
        <path d={FLAME_PATH} fill="#efece6" />

        {/* التعبئة الملونة المتدرجة حسب النسبة، بتوهج */}
        <g clipPath="url(#flameShape)" style={{ filter: `drop-shadow(0 0 ${3 * glow}px rgba(249,115,22,${glow}))` }}>
          <rect x="0" y={24 - 24 * fillRatio} width="24" height={24 * fillRatio} fill="url(#flameGrad)">
            {percent > 0 && (
              <animate
                attributeName="y"
                values={`${24 - 24 * fillRatio};${24 - 24 * fillRatio - 0.4};${24 - 24 * fillRatio}`}
                dur="2.6s"
                repeatCount="indefinite"
              />
            )}
          </rect>
        </g>

        {/* لمعة صغيرة أعلى يمين الشعلة، أسلوب الشعار */}
        <Sparkle opacity={percent >= 20 ? 1 : 0.35} />
      </svg>
    </div>
  );
}

// قسم الشعلة في الشاشة الرئيسية: عرض بصري فقط، دون منطق احتفالي
// (الاحتفال بإنجاز اليوم أصبح مُدارًا مركزياً في AppContext + DailyCelebrationOverlay
// حتى لا يظهر خطأً عند حذف/أرشفة مهمة يرفع النسبة صدفة إلى 100%)
export default function FlameSection({ percent, streakDays }) {
  return (
    <div className="flex flex-col items-center gap-3 py-6">
      <FlameSVG percent={percent} />
      <div className="flex items-center gap-2 bg-orange-50 px-4 py-1.5 rounded-full">
        <span className="text-lg">{streakDays > 0 ? '🔥' : '⚪'}</span>
        <span className="font-bold text-orange-600 text-sm">{streakDays} يوم متتالي</span>
      </div>
    </div>
  );
}
