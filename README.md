# Spark

هيكل مشروع تطبيق Spark مبني على React + Vite، بدون أي خادم خلفي — كل البيانات تُحفظ في
localStorage عبر طبقة عزل واحدة (`src/data/db.js`) يمكن استبدالها بـ IndexedDB لاحقاً دون
لمس بقية الملفات.

## التشغيل
```
npm install
npm run dev
```

## إن كان لديك مشروع Vite جاهز مسبقاً
انسخ فقط مجلد `src/` بالكامل إلى مشروعك، وتأكد من توفر:
- `react-router-dom` (`npm install react-router-dom`)
- Tailwind مُهيأ (انسخ `tailwind.config.js` و`postcss.config.js` إن لم تكن قد أعددتهما)
- خط Tajawal في `index.html` (اختياري، لدعم أفضل للعربية)

## خريطة الصفحات (Routes)
| المسار | الصفحة | يقابل في الخطاطة |
|---|---|---|
| `/` | Dashboard | الشاشة الرئيسية: الهيدر، لوحة المؤشرات، كروت المهام، الشعلة |
| `/task/:id` | TaskTimerPage | صفحة المهمة والمؤقت (4 حالات داخلية) |
| `/log` | LogSpark | سجل وتقويم الإنجاز |
| `/dump` | DumpBrain | صندوق التفريغ الذهني |
| `/badges` | SparkBadges | لوحة الأوسمة والإنجازات |
| `/focus` | FocusRating | مؤشر جودة التركيز |
| `/archive` | SparksArchive | مستودع الشرارات |

## بنية المجلدات
```
src/
  data/
    db.js          # كل عمليات القراءة/الكتابة على localStorage (tasks, historyLogs, dumpNotes)
    constants.js    # أنواع المهام، الحالات، الأوسمة، الرسائل التحفيزية
  context/
    AppContext.jsx  # الحالة العامة + دوال CRUD + نظام الإشعارات (toasts)
  hooks/
    useStreak.js    # حساب الـ Streak، نسبة إنجاز اليوم، ساعات التركيز، متوسط النجوم
  components/
    layout/         # Header, Sidebar
    dashboard/      # StatsFilters, ProgressCircle, TaskCard, FlameSection
    modals/         # TaskFormModal (إضافة/تعديل), ConfirmDialog (مشترك)
    timer/          # PreStartScreen, ActiveTimer, BreakMode, ReviewSession
    common/         # ToastStack, StarRating, ConfirmDialog
  pages/            # الصفحات السبع المرتبطة بالـ Router
```

## ملاحظات على القرارات التقنية
- **الحذف المنطقي**: حذف مهمة من الشاشة الرئيسية لا يمسحها، فقط `isDeleted = true` ثم تظهر
  في `/archive`. الحذف النهائي فقط من داخل الأرشيف.
- **سجل الجلسات مستقل**: `historyLogs` منفصل تماماً عن `tasks`، لذلك حذف مهمة لا يؤثر على
  حساب الشعلة أو الـ Streak التاريخي.
- **المسودات (Auto-Draft)**: حقول الملخص والملاحظات الصعبة في شاشة المراجعة تُحفظ تلقائياً في
  localStorage باسم `spark_draft_{taskId}` وتُمسح بعد الحفظ النهائي.
- **التحقق من صحة المدخلات**: كل الحدود المذكورة في الخطاطة (50 حرف للاسم، 8 ساعات كحد أقصى
  للمهمة، 30 دقيقة كحد أقصى للاستراحة، 365 يوم كحد أقصى للتكرار) مُطبّقة في `TaskFormModal`.

## ما يحتاج عملاً إضافياً منك
- الرموز التعبيرية بدل الصور: استبدلها بصور حقيقية إن أردت (`src/data/constants.js`).
- المهام المتكررة يومياً (`repeatType: daily`) لا تُعاد تلقائياً بعد منتصف الليل بعد — يحتاج
  هذا منطق "إعادة تصفير يومي" بسيط عند فتح التطبيق (تحقق من `MetaDB` في `db.js`، فيه أساس جاهز
  لبناء ذلك عليه: قارن `lastOpenedDate` بتاريخ اليوم).
- رسالة "صباح الغد" (`getMorningMessage` في `constants.js`) جاهزة كدالة لكن غير مربوطة بعد
  بواجهة — أضفها في `Dashboard.jsx` عند اكتشاف يوم جديد.
