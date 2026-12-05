import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { TASK_ICONS, TASK_REPEAT, LIMITS } from '../../data/constants.js';
import { useApp } from '../../context/AppContext.jsx';
import NumberField from '../common/NumberField.jsx';

const emptyForm = {
  name: '',
  icon: TASK_ICONS[0].id,
  durationHours: 0,
  durationMinutes: 30,
  breakMinutes: 5,
  repeatType: TASK_REPEAT.SINGLE,
  daysCount: 1,
  scheduledTime: '',
};

// editingTask: مهمة حقيقية (تملك id) لتعديلها.
// prefillName: اسم مبدئي عند الإنشاء من مصدر آخر (مثل صندوق التفريغ الذهني)، وليس تعديلاً.
// titleOverride / submitLabelOverride: لتخصيص نص العنوان وزر الحفظ حسب سياق الفتح.
export default function TaskFormModal({ open, onClose, editingTask, prefillName, titleOverride, submitLabelOverride, onSaved }) {
  const { addTask, editTask, pushToast } = useApp();
  const isEditing = !!(editingTask && editingTask.id);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (isEditing) {
        setForm({
          name: editingTask.name,
          icon: editingTask.icon,
          durationHours: editingTask.durationHours || 0,
          durationMinutes: editingTask.durationMinutes || 0,
          breakMinutes: editingTask.breakMinutes || 5,
          repeatType: editingTask.repeatType || TASK_REPEAT.SINGLE,
          daysCount: editingTask.daysCount || 1,
          scheduledTime: editingTask.scheduledTime || '',
        });
      } else {
        setForm({ ...emptyForm, name: prefillName || '' });
      }
      setErrors({});
    }
  }, [open, editingTask, isEditing, prefillName]);

  if (!open) return null;

  const validate = () => {
    const e = {};
    const trimmed = form.name.trim();
    if (!trimmed) e.name = 'الرجاء إدخال اسم المهمة، لا يمكن ترك الحقل فارغاً';
    else if (trimmed.length > LIMITS.NAME_MAX_LEN) e.name = `الاسم يجب ألا يتجاوز ${LIMITS.NAME_MAX_LEN} حرفاً`;

    if (form.durationHours > LIMITS.MAX_TASK_HOURS || (form.durationHours === LIMITS.MAX_TASK_HOURS && form.durationMinutes > 0)) {
      e.duration = `أقصى مدة مسموحة للمهمة هي ${LIMITS.MAX_TASK_HOURS} ساعات`;
    }
    if (form.durationHours === 0 && form.durationMinutes === 0) {
      e.duration = 'الرجاء تحديد مدة للمهمة';
    }

    if (form.breakMinutes > LIMITS.MAX_BREAK_MINUTES) {
      e.breakMinutes = `أقصى مدة للاستراحة ${LIMITS.MAX_BREAK_MINUTES} دقيقة، استعمل زر الإيقاف المؤقت إن احتجت وقتاً أكثر`;
    }

    if (form.repeatType === TASK_REPEAT.PERIOD) {
      const days = Number(form.daysCount);
      if (!Number.isInteger(days) || days <= 0) e.daysCount = 'الرجاء إدخال عدد أيام صحيح وموجب';
      else if (days > LIMITS.MAX_PERIOD_DAYS) e.daysCount = `أقصى عدد أيام مسموح هو ${LIMITS.MAX_PERIOD_DAYS} يوماً`;
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 350)); // منع الضغط المتكرر + إحساس بالحفظ
    const payload = { ...form, name: form.name.trim(), scheduledTime: form.scheduledTime || null };
    let result = null;
    if (isEditing) {
      editTask(editingTask.id, payload);
    } else {
      result = addTask(payload);
    }
    setSaving(false);
    onSaved?.(result);
    onClose();
  };

  const title = isEditing ? 'تعديل المهمة' : (titleOverride || 'إضافة مهمة جديدة');
  const submitLabel = isEditing ? 'حفظ التعديلات' : (submitLabelOverride || 'إنشاء المهمة');

  return (
    <div className="fixed inset-0 z-[90] bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 animate-pop-in-3d"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-5">{title}</h2>

        {/* اسم المهمة */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">اسم المهمة</label>
          <input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value.slice(0, LIMITS.NAME_MAX_LEN) }))}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-300"
            placeholder="مثال: مراجعة درس الرياضيات"
          />
          <div className="flex justify-between mt-1">
            {errors.name ? <span className="text-xs text-red-500">{errors.name}</span> : <span />}
            <span className="text-xs text-gray-400">{form.name.length}/{LIMITS.NAME_MAX_LEN}</span>
          </div>
        </div>

        {/* اختيار الرمز التعبيري */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">نوع المهمة</label>
          <div className="grid grid-cols-6 gap-2">
            {TASK_ICONS.map((ic) => (
              <button
                key={ic.id}
                type="button"
                onClick={() => setForm((f) => ({ ...f, icon: ic.id }))}
                className={`aspect-square rounded-xl flex items-center justify-center text-2xl border-2 transition
                ${form.icon === ic.id ? 'border-orange-400 bg-orange-50' : 'border-gray-100 hover:border-gray-200'}`}
                title={ic.label}
              >
                {ic.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* المدة */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">مدة المهمة</label>
          <div className="flex gap-3">
            <div className="flex-1">
              <NumberField
                min={0} max={8}
                value={form.durationHours}
                onChange={(v) => setForm((f) => ({ ...f, durationHours: v }))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5"
              />
              <span className="text-xs text-gray-400">ساعات</span>
            </div>
            <div className="flex-1">
              <NumberField
                min={0} max={59}
                value={form.durationMinutes}
                onChange={(v) => setForm((f) => ({ ...f, durationMinutes: v }))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5"
              />
              <span className="text-xs text-gray-400">دقائق</span>
            </div>
          </div>
          {errors.duration && <span className="text-xs text-red-500">{errors.duration}</span>}
        </div>

        {/* مدة الاستراحة */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">مدة الاستراحة (بالدقائق)</label>
          <NumberField
            min={1} max={30}
            value={form.breakMinutes}
            onChange={(v) => setForm((f) => ({ ...f, breakMinutes: v }))}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5"
          />
          {errors.breakMinutes && <span className="text-xs text-red-500">{errors.breakMinutes}</span>}
        </div>

        {/* التكرار */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">نوع التكرار</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: TASK_REPEAT.DAILY, label: 'يومياً' },
              { id: TASK_REPEAT.SINGLE, label: 'يوم واحد' },
              { id: TASK_REPEAT.PERIOD, label: 'مدة معينة' },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setForm((f) => ({ ...f, repeatType: r.id }))}
                className={`py-2 rounded-xl text-sm font-medium border-2 transition
                ${form.repeatType === r.id ? 'border-orange-400 bg-orange-50 text-orange-600' : 'border-gray-100 text-gray-600'}`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {form.repeatType === TASK_REPEAT.PERIOD && (
            <div className="mt-3">
              <NumberField
                min={1} max={365}
                value={form.daysCount}
                onChange={(v) => setForm((f) => ({ ...f, daysCount: v }))}
                placeholder="عدد الأيام"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5"
              />
              {errors.daysCount && <span className="text-xs text-red-500">{errors.daysCount}</span>}
            </div>
          )}
        </div>

        {/* جدولة الوقت (اختياري) - لربط المهمة بالجدول اليومي */}
        <div className="mb-5">
          <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
            <Clock size={15} className="text-orange-500" /> وقت محدد لهذه المهمة (اختياري)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="time"
              value={form.scheduledTime}
              onChange={(e) => setForm((f) => ({ ...f, scheduledTime: e.target.value }))}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-300"
            />
            {form.scheduledTime && (
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, scheduledTime: '' }))}
                className="text-xs text-gray-400 hover:text-red-500 px-2"
              >
                إلغاء
              </button>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1">
            حدّد وقتاً لتظهر المهمة أيضاً في "الجدول اليومي" مرتبة زمنياً — اتركه فارغاً لتبقى مهمة عادية بدون توقيت
          </p>
        </div>

        {/* أزرار التحكم */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 font-medium disabled:opacity-50"
          >
            إلغاء
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 py-3 rounded-xl bg-gradient-to-l from-orange-500 to-amber-400 text-white font-bold disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {saving && <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />}
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
