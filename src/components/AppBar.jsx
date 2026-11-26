import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon, KelasKuLogo } from './Icons';
import { useApp } from '../context/AppContext';

const topLevelRoutes = new Set(['/kelas', '/tugas', '/kalender', '/profil', '/guru']);

export default function AppBar({ customTitle }) {
  const { pathname } = useLocation();
  const { classes, user } = useApp();

  const isTeacher = user?.role === 'guru';
  const teacherClassPath = `/kelas/${user?.assignedClassId || 'imk'}`;

  const getTitle = () => {
    if (customTitle) return customTitle;
    if (pathname === '/kelas') return 'KelasKu';
    if (pathname === '/guru') return 'Portal Guru';
    if (pathname === '/tugas') return isTeacher ? 'Tugas IMK' : 'Semua Tugas';
    if (pathname === '/kalender') return 'Kalender';
    if (pathname === '/profil') return 'Profil';
    if (pathname.endsWith('/selesai')) return 'Tugas Terkirim';
    if (pathname.endsWith('/kumpul')) return 'Kumpulkan Tugas';
    if (pathname.includes('/tugas/')) return 'Detail Tugas';
    const m = pathname.match(/^\/kelas\/([^/]+)$/);
    if (m) {
      const k = classes.find(c => c.id === m[1]);
      return k ? k.nama : 'Detail Kelas';
    }
    return 'KelasKu';
  };

  const getBackTarget = () => {
    if (pathname.endsWith('/kumpul')) return pathname.replace('/kumpul', '');
    if (pathname.match(/^\/kelas\/[^/]+\/tugas\/[^/]+$/)) {
      const m = pathname.match(/^(\/kelas\/[^/]+)/);
      return m ? m[1] : isTeacher ? teacherClassPath : '/kelas';
    }
    if (pathname.match(/^\/kelas\/[^/]+$/)) {
      return isTeacher ? teacherClassPath : '/kelas';
    }
    return isTeacher ? teacherClassPath : '/kelas';
  };

  const isTeacherHome = isTeacher && pathname === teacherClassPath;
  const showBack = !topLevelRoutes.has(pathname) && !isTeacherHome && !pathname.endsWith('/selesai');
  const isHome = pathname === '/kelas' || pathname === '/guru' || isTeacherHome;

  return (
    <header id="app-bar" role="banner">
      {showBack && (
        <Link to={getBackTarget()} className="back-btn" aria-label="Kembali">
          <Icon name="arrowLeft" size={20} />
        </Link>
      )}
      <div className="bar-brand">
        {isHome && <KelasKuLogo size={32} idPrefix="bar" />}
        <span className="bar-title">{getTitle()}</span>
      </div>
      {user && (
        <span className={`role-chip ${isTeacher ? 'role-guru' : 'role-mhs'}`}>
          {isTeacher ? 'Dosen · IMK' : 'Mahasiswa'}
        </span>
      )}
    </header>
  );
}
