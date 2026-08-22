import React, { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import TaskFormModal from '../components/modals/TaskFormModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function DumpBrain() {
  const { dumpNotes, addDumpNote, removeDumpNote, pushToast } = useApp();
  const [text, setText] = useState('');
  const [convertNote, setConvertNote] = useState(null);

  const handleAdd = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      pushToast('لا يمكن إضافة فكرة فارغة', 'error');
      return;
    }
    addDumpNote(trimmed);
    setText('');
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <h1 className="text-xl font-extrabold bg-gradient-to-l from-orange-600 to-amber-500 bg-clip-text text-transparent">
        صندوق التفريغ الذهني
      </h1>
      <p className="text-sm text-gray-400 mb-5">دون أفكارك بسرعة دون أن تشتت تركيزك ثم يمكنك بسهولة تحويلها إلى مهمة لاحقا.</p>

      <div className="flex gap-2 mb-6">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="اكتب فكرة سريعة..."
          className="flex-1 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
        />
        <button onClick={handleAdd} className="px-5 rounded-xl bg-orange-500 text-white font-bold">+</button>
      </div>

      <div className="flex flex-col gap-3">
        {dumpNotes.length === 0 && (
          <EmptyState
            icon={Lightbulb}
            title="لا توجد أفكار مسجلة بعد"
            description="دون أي فكرة تخطر ببالك هنا بسرعة و حولها لاحقا إلى مهمة حقيقية"
          />
        )}
        {dumpNotes.map((note) => (
          <div key={note.id} className="interactive-card bg-white dark:bg-[#1a1d23] rounded-xl shadow-sm p-4 flex items-start justify-between gap-3">
            <p className="text-sm text-gray-700 flex-1">{note.text}</p>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => setConvertNote(note)}
                className="text-xs bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg font-medium"
              >
                تحويل لمهمة
              </button>
              <button
                onClick={() => removeDumpNote(note.id)}
                className="text-xs bg-red-50 text-red-500 px-3 py-1.5 rounded-lg font-medium"
              >
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* نافذة إنشاء مهمة جديدة من الفكرة (وليس تعديل مهمة موجودة) */}
      <TaskFormModal
        open={!!convertNote}
        onClose={() => setConvertNote(null)}
        prefillName={convertNote?.text}
        titleOverride="تحويل الفكرة إلى مهمة"
        submitLabelOverride="إنشاء المهمة"
        onSaved={(createdTask) => {
          if (createdTask && convertNote) removeDumpNote(convertNote.id);
        }}
      />
    </div>
  );
}
