import React, { useState } from 'react';
import { Flame, TimerReset, Archive, ChevronLeft, ChevronRight } from 'lucide-react';

const SLIDES = [
  {
    Icon: Flame,
    title: 'شرارتك اليومية',
    text: 'كل مهمة تُنجزها تُغذّي شعلتك. أنجز كل مهام يومك لتمتلئ الشعلة بالكامل، وحافظ على الاستمرارية (Streak) يوماً بعد يوم.',
    color: 'from-orange-500 to-amber-400',
  },
  {
    Icon: TimerReset,
    title: 'مؤقت التركيز',
    text: 'ابدأ أي مهمة بمؤقت مخصص، خذ استراحات عند الحاجة، وفي النهاية راجع جلستك وقيّم تركيزك بنجوم.',
    color: 'from-sky-500 to-cyan-400',
  },
  {
    Icon: Archive,
    title: 'مستودع الشرارات',
    text: 'حذف مهمة لا يعني فقدانها؛ تُنقل إلى المستودع ويمكنك استرجاعها فوراً أو تجديد تاريخها في أي وقت.',
    color: 'from-emerald-500 to-teal-400',
  },
];

export default function OnboardingFlow({ onFinish }) {
  const [step, setStep] = useState(0);
  const isLast = step === SLIDES.length - 1;
  const slide = SLIDES[step];

  return (
    <div className="fixed inset-0 z-[120] bg-white dark:bg-[#0f1115] flex flex-col items-center justify-between px-6 py-10">
      <button
        onClick={onFinish}
        className="self-start text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
      >
        تخطّي
      </button>

      <div key={step} className="flex-1 flex flex-col items-center justify-center text-center max-w-sm animate-slide-in">
        <div className={`w-28 h-28 rounded-3xl bg-gradient-to-br ${slide.color} flex items-center justify-center mb-8 shadow-lg`}>
          <slide.Icon className="w-14 h-14 text-white" strokeWidth={1.6} />
        </div>
        <h2 className="text-xl font-extrabold text-gray-800 dark:text-gray-100 mb-3">{slide.title}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{slide.text}</p>
      </div>

      <div className="w-full flex items-center justify-between">
        <div className="flex gap-1.5">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${i === step ? 'w-6 bg-orange-500' : 'w-1.5 bg-gray-200 dark:bg-gray-700'}`}
            />
          ))}
        </div>

        <div className="flex gap-2">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="w-11 h-11 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center"
              aria-label="السابق"
            >
              <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
          )}
          <button
            onClick={() => (isLast ? onFinish() : setStep((s) => s + 1))}
            className="h-11 px-6 rounded-full bg-gradient-to-l from-orange-500 to-amber-400 text-white font-bold flex items-center gap-1.5"
          >
            {isLast ? 'ابدأ الآن' : 'التالي'}
            {!isLast && <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
