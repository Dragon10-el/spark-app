import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, Clock, XCircle, Timer } from 'lucide-react';
import StarRating from '../common/StarRating.jsx';
import NumberField from '../common/NumberField.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { LIMITS, TASK_STATUS } from '../../data/constants.js';

function draftKey(taskId) {
  return `spark_draft_${taskId}`;
}

export default function ReviewSession({ task, elapsedSeconds, breaksTaken, onSave }) {
  const { pushToast } = useApp();
  const draft = useRef(JSON.parse(localStorage.getItem(draftKey(task.id)) || '{}'));

  const [status, setStatus] = useState(draft.current.status || TASK_STATUS.COMPLETED);
  const [summary, setSummary] = useState(draft.current.summary || '');
  const [difficultNotes, setDifficultNotes] = useState(draft.current.difficultNotes || '');
  const [stars, setStars] = useState(draft.current.stars || 0);
  const [saving, setSaving] = useState(false);

  // خيار "هل تحتاج المزيد من الوقت؟" (يظهر فقط عندما تكون المهمة غير مكتملة)
  const [wantsMoreTime, setWantsMoreTime] = useState(false);
  const [extraHours, setExtraHours] = useState(0);
  const [extraMinutes, setExtraMinutes] = useState(30);
  const [extraBreak, setExtraBreak] = useState(task.breakMinutes || 5);

  useEffect(() => {
    localStorage.setItem(draftKey(task.id), JSON.stringify({ status, summary, difficultNotes, stars }));
  }, [status, summary, difficultNotes, stars, task.id]);

  const showMoreTimeOption = status !== TASK_STATUS.COMPLETED;

  const buildSessionData = () => ({
    completed: status === TASK_STATUS.COMPLETED,
    status,
    summary,
    difficultNotes,
    stars,
    minutes: Math.round(elapsedSeconds / 60),
    breaksTaken,
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 300));
    onSave(buildSessionData());
    localStorage.removeItem(draftKey(task.id));
    setSaving(false);
  };

  const handleExtend = async () => {
    if (extraHours === 0 && extraMinutes === 0) {
      pushToast('الرجاء تحديد مدة إضافية صالحة', 'error');
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 300));
    onSave({
      ...buildSessionData(),
      extendWith: { durationHours: extraHours, durationMinutes: extraMinutes, breakMinutes: extraBreak },
    });
    localStorage.removeItem(draftKey(task.id));
    setSaving(false);
  };

  return (
    <div className="max-w-lg mx-auto px-5 py-8">
      <h2 className="text-xl font-bold mb-6 text-center text-gray-800 dark:text-gray-100">مراجعة الجلسة</h2>

      {/* حالة المهمة: 3 خيارات */}
      <div className="border-2 border-blue-300 bg-blue-50 dark:bg-blue-500/10 rounded-2xl p-4 mb-5">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">ما هي حالة المهمة؟</p>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setStatus(TASK_STATUS.COMPLETED)}
            className={`py-2.5 rounded-xl font-medium text-xs sm:text-sm border-2 flex flex-col items-center gap-1 ${status === TASK_STATUS.COMPLETED ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-200 dark:border-gray-700 text-gray-500'}`}
          >
            <CheckCircle2 size={18} /> مكتملة
          </button>
          <button
            onClick={() => setStatus(TASK_STATUS.IN_PROGRESS)}
            className={`py-2.5 rounded-xl font-medium text-xs sm:text-sm border-2 flex flex-col items-center gap-1 ${status === TASK_STATUS.IN_PROGRESS ? 'bg-orange-500 border-orange-500 text-white' : 'border-gray-200 dark:border-gray-700 text-gray-500'}`}
          >
            <Clock size={18} /> في طور الإنجاز
          </button>
          <button
            onClick={() => setStatus(TASK_STATUS.NOT_STARTED)}
            className={`py-2.5 rounded-xl font-medium text-xs sm:text-sm border-2 flex flex-col items-center gap-1 ${status === TASK_STATUS.NOT_STARTED ? 'bg-red-400 border-red-400 text-white' : 'border-gray-200 dark:border-gray-700 text-gray-500'}`}
          >
            <XCircle size={18} /> غير مكتملة
          </button>
        </div>
      </div>

      {/* خيار المزيد من الوقت - يظهر فقط إن لم تكن المهمة مكتملة */}
      {showMoreTimeOption && (
        <div className="border-2 border-amber-200 bg-amber-50 dark:bg-amber-500/10 rounded-2xl p-4 mb-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">هل تحتاج المزيد من الوقت؟</p>
            <div className="flex gap-2">
              <button
                onClick={() => setWantsMoreTime(true)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${wantsMoreTime ? 'bg-amber-500 text-white' : 'bg-white dark:bg-[#20232b] text-amber-600 border border-amber-300'}`}
              >
                نعم
              </button>
              <button
                onClick={() => setWantsMoreTime(false)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${!wantsMoreTime ? 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-200' : 'bg-white dark:bg-[#20232b] text-gray-400 border border-gray-200 dark:border-gray-700'}`}
              >
                لا
              </button>
            </div>
          </div>

          {wantsMoreTime && (
            <div className="mt-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">حدد مدة إضافية ومدة الاستراحة سيضهر المؤقت مباشرة بعد الحفظ لمتابعة العمل</p>
              <div className="flex gap-3 mb-3">
                <div className="flex-1">
                  <NumberField min={0} max={8} value={extraHours} onChange={setExtraHours} className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5" />
                  <span className="text-xs text-gray-400">ساعات</span>
                </div>
                <div className="flex-1">
                  <NumberField min={0} max={59} value={extraMinutes} onChange={setExtraMinutes} className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5" />
                  <span className="text-xs text-gray-400">دقائق</span>
                </div>
              </div>
              <div className="mb-4">
                <NumberField min={1} max={30} value={extraBreak} onChange={setExtraBreak} className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5" />
                <span className="text-xs text-gray-400">مدة الاستراحة (دقائق)</span>
              </div>
              <button
                onClick={handleExtend}
                disabled={saving}
                className="w-full py-3 rounded-xl bg-amber-500 text-white font-bold disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {saving && <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />}
                <Timer size={17} /> حفظ ومتابعة العمل الآن
              </button>
            </div>
          )}
        </div>
      )}

      {/* ملخص الإنجاز */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">ملخص الإنجاز</label>
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value.slice(0, LIMITS.NOTES_MAX_LEN))}
          rows={3}
          className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-300"
          placeholder="ما هي الملاحظات التي لديك حول ما انجزته في هاته الجلسة؟"
        />
        <div className="flex justify-end mt-1">
          <span className="text-xs text-gray-400">{summary.length}/{LIMITS.NOTES_MAX_LEN}</span>
        </div>
      </div>

      {/* الملاحظات الصعبة */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">نقاط تحتاج مراجعة</label>
        <textarea
          value={difficultNotes}
          onChange={(e) => setDifficultNotes(e.target.value.slice(0, LIMITS.NOTES_MAX_LEN))}
          rows={3}
          className="w-full border-2 border-red-200 dark:border-red-500/30 rounded-xl px-4 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-red-300"
          placeholder="ما هي الصعوبات التي واجهتها و لم تفهمها أو تحتاج إعادة مراجعتها؟"
        />
        <div className="flex justify-end mt-1">
          <span className="text-xs text-gray-400">{difficultNotes.length}/{LIMITS.NOTES_MAX_LEN}</span>
        </div>
      </div>

      {/* تقييم الجلسة */}
      <div className="mb-8 text-center">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">قيم جودة الجلسة</label>
        <div className="flex justify-center">
          <StarRating value={stars} onChange={setStars} />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-3.5 rounded-xl bg-gradient-to-l from-orange-500 to-amber-400 text-white font-bold shadow-lg shadow-orange-200 disabled:opacity-60 flex items-center justify-center gap-2"
      >
        {saving && <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />}
        حفظ الجلسة
      </button>
    </div>
  );
}
 