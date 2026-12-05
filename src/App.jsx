import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import Header from './components/layout/Header.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import ToastStack from './components/common/ToastStack.jsx';
import DailyCelebrationOverlay from './components/common/DailyCelebrationOverlay.jsx';
import FallingLeaves from './components/common/FallingLeaves.jsx';
import OnboardingFlow from './components/onboarding/OnboardingFlow.jsx';

import Dashboard from './pages/Dashboard.jsx';
import TaskTimerPage from './pages/TaskTimerPage.jsx';
import LogSpark from './pages/LogSpark.jsx';
import DumpBrain from './pages/DumpBrain.jsx';
import SparkBadges from './pages/SparkBadges.jsx';
import FocusRating from './pages/FocusRating.jsx';
import SparksArchive from './pages/SparksArchive.jsx';
import DailySchedule from './pages/DailySchedule.jsx';

const THEME_KEY = 'spark_theme';
const ONBOARDING_KEY = 'spark_onboarding_seen';

function getInitialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem(ONBOARDING_KEY));

  // تطبيق كلاس .dark على <html> عند تغيّر المظهر + حفظ التفضيل
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const finishOnboarding = useCallback(() => {
    localStorage.setItem(ONBOARDING_KEY, '1');
    setShowOnboarding(false);
  }, []);

  return (
    <AppProvider>
      {showOnboarding && <OnboardingFlow onFinish={finishOnboarding} />}

      <BrowserRouter>
        <div dir="rtl" className="min-h-screen font-sans text-gray-800 dark:text-gray-100">
          <Header onToggleSidebar={() => setSidebarOpen((o) => !o)} theme={theme} onToggleTheme={toggleTheme} />
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          <main>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/task/:id" element={<TaskTimerPage />} />
              <Route path="/schedule" element={<DailySchedule />} />
              <Route path="/log" element={<LogSpark />} />
              <Route path="/dump" element={<DumpBrain />} />
              <Route path="/badges" element={<SparkBadges />} />
              <Route path="/focus" element={<FocusRating />} />
              <Route path="/archive" element={<SparksArchive />} />
            </Routes>
          </main>

          <ToastStack />
          <FallingLeaves />
          <DailyCelebrationOverlay />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
