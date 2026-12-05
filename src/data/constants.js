// ============================================================
// ثوابت التطبيق: أنواع المهام، الألوان، رسائل التحفيز، الأوسمة
// ============================================================

// أنواع المهام مع الرموز التعبيرية (لا حاجة لصور خارجية)
export const TASK_ICONS = [
  { id: 'study', label: 'دراسة', emoji: '📚' },
  { id: 'reading', label: 'قراءة كتب', emoji: '📖' },
  { id: 'workout', label: 'تمارين رياضية', emoji: '🏋️' },
  { id: 'walk', label: 'نزهة', emoji: '🚶' },
  { id: 'repair', label: 'أعمال إصلاح', emoji: '🔧' },
  { id: 'housework', label: 'أعمال منزلية', emoji: '🧹' },
  // إضافات مقترحة تغطي مجالات إنتاجية شائعة أخرى
  { id: 'writing', label: 'كتابة', emoji: '✍️' },
  { id: 'coding', label: 'برمجة', emoji: '💻' },
  { id: 'meditation', label: 'تأمل واسترخاء', emoji: '🧘' },
  { id: 'music', label: 'موسيقى', emoji: '🎵' },
  { id: 'cooking', label: 'طبخ', emoji: '🍳' },
  { id: 'planning', label: 'تخطيط وتنظيم', emoji: '🗓️' },
];

export const getIcon = (id) => TASK_ICONS.find((i) => i.id === id) || TASK_ICONS[0];

// حالات المهمة
export const TASK_STATUS = {
  NOT_STARTED: 'not_started',   // أحمر
  IN_PROGRESS: 'in_progress',   // برتقالي
  COMPLETED: 'completed',       // أخضر
};

export const STATUS_META = {
  [TASK_STATUS.NOT_STARTED]: { label: 'لم تبدأ بعد', color: '#e5484d', bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-600' },
  [TASK_STATUS.IN_PROGRESS]: { label: 'قيد الإنجاز', color: '#f5a623', bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-600' },
  [TASK_STATUS.COMPLETED]: { label: 'مكتملة', color: '#30a46c', bg: 'bg-green-50', border: 'border-green-400', text: 'text-green-600' },
};

// أنواع تكرار المهمة
export const TASK_REPEAT = {
  DAILY: 'daily',       // متكررة يومياً
  SINGLE: 'single',     // مهمة ليوم واحد
  PERIOD: 'period',     // لمدة معينة (عدد أيام)
};

// حدود الإدخال (مطابقة لخطاطة زر الإضافة)
export const LIMITS = {
  NAME_MAX_LEN: 50,
  MAX_TASK_HOURS: 8,
  MAX_BREAK_MINUTES: 30,
  MAX_PERIOD_DAYS: 365,
  NOTES_MAX_LEN: 500,
};

// رسائل دائرة النسبة المئوية (لوحة المؤشرات)
export const getProgressMessage = (percent) => {
  if (percent <= 0) return 'هيا نبدأ';
  if (percent < 50) return 'بداية موفقة!';
  if (percent < 75) return 'لقد أنهيت النصف، استمر';
  if (percent < 100) return 'أوشكت على الانتهاء!';
  return 'أحسنت! أنجزت كل شيء اليوم 🎉';
};

// رسائل صباح الغد حسب أداء الأمس
export const getMorningMessage = (yesterdayPercent) => {
  if (yesterdayPercent === null) return 'صباح الخير! جاهز ليوم منتج؟ ✨';
  if (yesterdayPercent >= 100) return 'إنجاز رائع أمس! واصل هذا الزخم اليوم 🔥';
  if (yesterdayPercent >= 40) return 'أداء جيد أمس، اليوم فرصة لتقديم المزيد 💪';
  return 'كل يوم بداية جديدة، لا بأس بالأمس، هيا نحقق شيئاً جميلاً اليوم 🌱';
};

// عتبات الأوسمة
export const BADGES = [
  { id: 'streak_3', type: 'streak', threshold: 3, label: 'شرارة الاستمرارية', emoji: '🔥' },
  { id: 'streak_7', type: 'streak', threshold: 7, label: 'أسبوع كامل', emoji: '🔥' },
  { id: 'streak_30', type: 'streak', threshold: 30, label: 'شهر من الالتزام', emoji: '🔥' },
  { id: 'hours_10', type: 'hours', threshold: 10, label: '10 ساعات تركيز', emoji: '⏱️' },
  { id: 'hours_50', type: 'hours', threshold: 50, label: '50 ساعة تركيز', emoji: '⏱️' },
  { id: 'hours_100', type: 'hours', threshold: 100, label: '100 ساعة تركيز', emoji: '⏱️' },
  { id: 'tasks_50', type: 'tasks', threshold: 50, label: 'وسم الإنجاز', emoji: '🏅' },
];
