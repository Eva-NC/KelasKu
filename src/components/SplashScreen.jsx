import React, { useEffect, useState } from 'react';
import { KelasKuLogo } from './Icons';

// HCI: Feedback — Splash screen singkat dengan animasi one-shot, dapat diketuk untuk langsung masuk

export default function SplashScreen({ onComplete }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setExiting(true), 1350);
    const t2 = setTimeout(() => onComplete?.(), 1700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onComplete]);

  const handleDismiss = () => {
    setExiting(true);
    setTimeout(() => onComplete?.(), 300);
  };

  return (
    <div
      className={`splash-screen${exiting ? ' splash-exit' : ''}`}
      role="status"
      aria-label="Memuat KelasKu"
      onClick={handleDismiss}
    >
      <div className="splash-ambient" aria-hidden="true">
        <div className="splash-orb splash-orb-1" />
        <div className="splash-orb splash-orb-2" />
      </div>
      <div className="splash-content">
        <div className="splash-logo-glass">
          <KelasKuLogo size={84} animated idPrefix="splash" />
          <span className="splash-sheen" aria-hidden="true" />
        </div>
        <div className="splash-brand">KelasKu</div>
        <div className="splash-tagline">Semua tugas kuliahmu, satu tempat</div>
      </div>
    </div>
  );
}
