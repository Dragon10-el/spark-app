import { MESSAGE_BANK } from '../data/messages.js';

const LAST_MESSAGE_KEY = 'spark_last_smart_message';

function pickFrom(pool) {
  if (!pool || pool.length === 0) return null;
  const lastMsg = localStorage.getItem(LAST_MESSAGE_KEY);
  // نستثني آخر رسالة ظهرت لتجنب التكرار المباشر (إلا إن كانت هي الخيار الوحيد المتاح)
  const candidates = pool.length > 1 ? pool.filter((m) => m !== lastMsg) : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  localStorage.setItem(LAST_MESSAGE_KEY, chosen);
  return chosen;
}

// يجمع كل فئات الرسائل المطابقة لسلوك المستخدم في هذه الجلسة تحديداً،
// ثم يختار واحدة عشوائياً من المجموعة المُجمَّعة - كلما تعددت الحالات المطابقة
// (تركيز عالٍ + سرعة + تحسن عن الأمس...) كلما اتسع الخيار مع بقائه ملائماً للسياق.
// هذا كله منطق شرطي بسيط بدون أي استدعاء AI خارجي.
export function pickSmartMessage({ completed, minutes, plannedMinutes, breaksTaken, stars, improvedFromYesterday }) {
  if (!completed) {
    return pickFrom(MESSAGE_BANK.notCompleted);
  }

  let pool = [...MESSAGE_BANK.completedGeneric];

  if (breaksTaken <= 1) pool.push(...MESSAGE_BANK.lowBreaks);
  else if (breaksTaken >= 4) pool.push(...MESSAGE_BANK.manyBreaks);

  if (plannedMinutes > 0) {
    if (minutes <= plannedMinutes * 0.85) pool.push(...MESSAGE_BANK.completedFast);
    else if (minutes >= plannedMinutes * 1.15) pool.push(...MESSAGE_BANK.completedSlow);
  }

  if (stars >= 4) pool.push(...MESSAGE_BANK.highFocus);
  else if (stars > 0 && stars <= 2) pool.push(...MESSAGE_BANK.lowFocus);

  if (improvedFromYesterday) pool.push(...MESSAGE_BANK.improvedFromYesterday);

  const hour = new Date().getHours();
  if (hour < 10) pool.push(...MESSAGE_BANK.morning);
  else if (hour >= 20) pool.push(...MESSAGE_BANK.evening);

  return pickFrom(pool);
}

// يقارن عدد المهام المكتملة اليوم بعدد المهام المكتملة أمس، اعتماداً على سجل الجلسات الموجود أصلاً
export function computeImprovedFromYesterday(historyLogs) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const yesterdayStr = y.toISOString().slice(0, 10);

  const countCompleted = (dateStr) =>
    historyLogs.filter((l) => l.date === dateStr && l.completed).length;

  return countCompleted(todayStr) > countCompleted(yesterdayStr);
}
