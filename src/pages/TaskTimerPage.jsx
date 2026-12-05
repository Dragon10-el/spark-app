import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import PreStartScreen from '../components/timer/PreStartScreen.jsx';
import ActiveTimer from '../components/timer/ActiveTimer.jsx';
import BreakMode from '../components/timer/BreakMode.jsx';
import ReviewSession from '../components/timer/ReviewSession.jsx';
import { playGentleChime } from '../utils/sound.js';
import { requestNotificationPermission, notifyIfHidden } from '../utils/notifications.js';
import { pickSmartMessage, computeImprovedFromYesterday } from '../utils/smartMessage.js';

const PHASE = { PRE: 'pre', ACTIVE: 'active', BREAK: 'break', REVIEW: 'review' };

export default function TaskTimerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, editTask, finishSession, pushToast, historyLogs } = useApp();
  const task = tasks.find((t) => t.id === id);

  const totalSeconds = task ? (task.durationHours || 0) * 3600 + (task.durationMinutes || 0) * 60 : 0;
  const breakSeconds = task ? (task.breakMinutes || 5) * 60 : 300;

  const [phase, setPhase] = useState(PHASE.PRE);
  const [remaining, setRemaining] = useState(totalSeconds);
  const [breakRemaining, setBreakRemaining] = useState(breakSeconds);
  const [breaksTaken, setBreaksTaken] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const intervalRef = useRef(null);

  // العداد التنازلي الرئيسي
  useEffect(() => {
    if (phase !== PHASE.ACTIVE || isPaused) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(intervalRef.current);
          playGentleChime(); // جرس خفيف عند انتهاء المؤقت الرئيسي
          notifyIfHidden('انتهى وقت المهمة! ⏱️', `حان وقت مراجعة جلسة "${task.name}"`);
          setPhase(PHASE.REVIEW);
          return 0;
        }
        return r - 1;
      });
      setElapsedSeconds((e) => e + 1);
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [phase, isPaused]);

  // عداد الاستراحة
  useEffect(() => {
    if (phase !== PHASE.BREAK) return;
    const t = setInterval(() => {
      setBreakRemaining((r) => {
        if (r <= 1) {
          clearInterval(t);
          playGentleChime(); // جرس خفيف عند انتهاء وقت الاستراحة
          notifyIfHidden('انتهت الاستراحة 🌿', 'حان وقت العودة إلى العمل، بالتوفيق!');
          setPhase(PHASE.ACTIVE);
          return breakSeconds;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [phase, breakSeconds]);

  const handleStart = useCallback(() => {
    requestNotificationPermission(); // نطلب الإذن هنا (بعد لمسة مستخدم فعلية) بدل عند فتح التطبيق مباشرة
    setPhase(PHASE.ACTIVE);
    editTask(task.id, { status: 'in_progress' });
  }, [editTask, task]);

  const handleBreak = useCallback(() => {
    setBreakRemaining(breakSeconds);
    setBreaksTaken((n) => n + 1);
    setPhase(PHASE.BREAK);
  }, [breakSeconds]);

  const handleExit = useCallback(() => {
    // خروج اضطراري: يحفظ الوقت الذي مضى تلقائياً
    setPhase(PHASE.REVIEW);
  }, []);

  const handleSaveSession = useCallback((sessionData) => {
    const { extendWith, ...logData } = sessionData;
    // نحفظ لقطة من اسم ورمز المهمة داخل السجل نفسه، حتى تبقى متاحة لاحقاً
    // بغض النظر عن مصير المهمة (أرشفة أو حذف نهائي)
    finishSession(task.id, { ...logData, taskName: task.name, taskIcon: task.icon });

    if (extendWith) {
      // تحديث مدة المهمة والاستراحة، ثم إعادة فتح المؤقت مباشرة دون المرور بشاشة التمهيد
      editTask(task.id, {
        durationHours: extendWith.durationHours,
        durationMinutes: extendWith.durationMinutes,
        breakMinutes: extendWith.breakMinutes,
        status: 'in_progress',
      });
      const newTotal = extendWith.durationHours * 3600 + extendWith.durationMinutes * 60;
      setRemaining(newTotal);
      setElapsedSeconds(0);
      setBreaksTaken(0);
      setBreakRemaining(extendWith.breakMinutes * 60);
      setIsPaused(false);
      setPhase(PHASE.ACTIVE);
      pushToast('تم تخصيص وقت إضافي، بالتوفيق! ⏱️', 'success');
      return;
    }

    pushToast(
      pickSmartMessage({
        completed: sessionData.completed,
        minutes: sessionData.minutes,
        plannedMinutes: Math.round(totalSeconds / 60),
        breaksTaken: sessionData.breaksTaken,
        stars: sessionData.stars,
        improvedFromYesterday: computeImprovedFromYesterday(historyLogs),
      }) || (sessionData.completed ? 'أحسنت! تم حفظ الجلسة 🎉' : 'تم حفظ الجلسة'),
      'success'
    );
    navigate('/');
  }, [finishSession, editTask, task, pushToast, navigate, historyLogs, totalSeconds]);

  if (!task) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 mb-4">لم يتم العثور على هذه المهمة (ربما تم حذفها).</p>
        <button onClick={() => navigate('/')} className="text-orange-500 font-medium">العودة إلى الرئيسية</button>
      </div>
    );
  }

  return (
    <div>
      {phase === PHASE.PRE && <PreStartScreen task={task} onStart={handleStart} />}

      {phase === PHASE.ACTIVE && (
        <ActiveTimer
          task={task}
          remainingSeconds={remaining}
          totalSeconds={totalSeconds}
          isPaused={isPaused}
          onPause={() => setIsPaused(true)}
          onResume={() => setIsPaused(false)}
          onBreak={handleBreak}
          onExit={handleExit}
        />
      )}

      {phase === PHASE.BREAK && (
        <BreakMode
          remainingSeconds={breakRemaining}
          breakNumber={breaksTaken}
          onReturn={() => setPhase(PHASE.ACTIVE)}
        />
      )}

      {phase === PHASE.REVIEW && (
        <ReviewSession
          task={task}
          elapsedSeconds={elapsedSeconds}
          breaksTaken={breaksTaken}
          onSave={handleSaveSession}
        />
      )}
    </div>
  );
}
