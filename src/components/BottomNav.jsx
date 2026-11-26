import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from './Icons';
import { useApp } from '../context/AppContext';

export default function BottomNav() {
  const { pathname } = useLocation();
  const { user } = useApp();
  const isTeacher = user?.role === 'guru';
  const teacherClassPath = `/kelas/${user?.assignedClassId || 'imk'}`;

  const navItems = isTeacher
    ? [
        { label: 'Kelas IMK', icon: 'briefcase', to: teacherClassPath, active: pathname === teacherClassPath || pathname.startsWith(`${teacherClassPath}/`) },
        { label: 'Tugas', icon: 'tasks', to: '/tugas', active: pathname === '/tugas' },
        { label: 'Kalender', icon: 'calendar', to: '/kalender', active: pathname === '/kalender' },
        { label: 'Profil', icon: 'user', to: '/profil', active: pathname === '/profil' }
      ]
    : [
        { label: 'Kelas', icon: 'grid', to: '/kelas', active: pathname === '/kelas' || pathname.startsWith('/kelas/') },
        { label: 'Tugas', icon: 'tasks', to: '/tugas', active: pathname === '/tugas' },
        { label: 'Kalender', icon: 'calendar', to: '/kalender', active: pathname === '/kalender' },
        { label: 'Profil', icon: 'user', to: '/profil', active: pathname === '/profil' }
      ];

  return (
    <nav id="bottom-nav" role="navigation" aria-label="Navigasi utama">
      {navItems.map(item => (
        <Link
          key={item.to}
          to={item.to}
          className={`nav-item${item.active ? ' active' : ''}`}
          aria-label={item.label}
          aria-current={item.active ? 'page' : undefined}
        >
          <span className="nav-icon" aria-hidden="true">
            <Icon name={item.icon} size={21} />
          </span>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
