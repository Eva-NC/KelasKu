import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import SplashScreen from './components/SplashScreen';
import AppBar from './components/AppBar';
import BottomNav from './components/BottomNav';
import ToastContainer from './components/Toast';
import Dialog from './components/Dialog';
import { Icon } from './components/Icons';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ClassListPage from './pages/ClassListPage';
import ClassDetailPage from './pages/ClassDetailPage';
import AssignmentDetailPage from './pages/AssignmentDetailPage';
import SubmitFormPage from './pages/SubmitFormPage';
import SubmitSuccessPage from './pages/SubmitSuccessPage';
import AllAssignmentsPage from './pages/AllAssignmentsPage';
import CalendarPage from './pages/CalendarPage';
import ProfilePage from './pages/ProfilePage';
import TeacherDashboardPage from './pages/TeacherDashboardPage';

function RequireAuth({ children }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function NotFoundPage() {
  const { user } = useApp();
  const target = !user ? '/' : user.role === 'guru' ? '/guru' : '/kelas';
  return (
    <div className="not-found">
      <span className="icon"><Icon name="search" size={28} /></span>
      <h2>Halaman Tidak Ditemukan</h2>
      <p>URL yang Anda masukkan tidak valid.</p>
      <Link to={target} className="btn btn-primary">Kembali ke Beranda</Link>
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const { user } = useApp();
  const [showSplash, setShowSplash] = useState(true);

  const isAuthShellHidden = pathname === '/' || pathname === '/login' || !user;
  const homePath = user?.role === 'guru' ? `/kelas/${user.assignedClassId || 'imk'}` : '/kelas';

  useEffect(() => {
    const appEl = document.getElementById('app');
    if (appEl) appEl.scrollTop = 0;
  }, [pathname]);

  return (
    <>
      <div id="phone-frame">
        {/* Background lembut seragam di seluruh halaman */}
        <div className="welcome-art" aria-hidden="true">
          <div className="welcome-sphere" />
          <div className="welcome-ribbon" />
          <div className="welcome-bar-amber" />
          <div className="welcome-bar-lavender" />
        </div>

        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

        {!isAuthShellHidden && <AppBar />}

        <main id="app" className={isAuthShellHidden ? '' : 'with-bottom-nav'} role="main" aria-live="polite">
          <Routes>
            {/* Halaman Publik: Welcome Pick Account & Login 2 Jalur */}
            <Route
              path="/"
              element={user ? <Navigate to={homePath} replace /> : <LandingPage />}
            />
            <Route
              path="/login"
              element={user ? <Navigate to={homePath} replace /> : <LoginPage />}
            />

            {/* Halaman Terlindungi: Mahasiswa & Guru (Guru otomatis terkunci ke IMK) */}
            <Route
              path="/kelas"
              element={
                <RequireAuth>
                  {user?.role === 'guru' ? <Navigate to={homePath} replace /> : <ClassListPage />}
                </RequireAuth>
              }
            />
            <Route path="/guru" element={<RequireAuth><TeacherDashboardPage /></RequireAuth>} />
            <Route path="/kelas/:id" element={<RequireAuth><ClassDetailPage /></RequireAuth>} />
            <Route path="/kelas/:id/tugas/:tugasId" element={<RequireAuth><AssignmentDetailPage /></RequireAuth>} />
            <Route path="/kelas/:id/tugas/:tugasId/kumpul" element={<RequireAuth><SubmitFormPage /></RequireAuth>} />
            <Route path="/kelas/:id/tugas/:tugasId/selesai" element={<RequireAuth><SubmitSuccessPage /></RequireAuth>} />
            <Route path="/tugas" element={<RequireAuth><AllAssignmentsPage /></RequireAuth>} />
            <Route path="/kalender" element={<RequireAuth><CalendarPage /></RequireAuth>} />
            <Route path="/profil" element={<RequireAuth><ProfilePage /></RequireAuth>} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        {!isAuthShellHidden && <BottomNav />}
      </div>

      <ToastContainer />
      <Dialog />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppShell />
      </HashRouter>
    </AppProvider>
  );
}
