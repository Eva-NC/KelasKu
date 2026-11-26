import React from 'react';

// HCI: Consistency — Seluruh ikon SVG inline dengan stroke 1.85px, tanpa emoticon/emoji

const baseProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true'
};

export function Icon({ name, size = 20, className = '' }) {
  const props = { ...baseProps, width: size, height: size, className };

  switch (name) {
    case 'grid':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
        </svg>
      );
    case 'tasks':
      return (
        <svg {...props}>
          <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
          <path d="M8.5 8.5h7" />
          <path d="M8.5 12.5h7" />
          <path d="M8.5 16.5h4.5" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...props}>
          <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
          <path d="M16 2.5v4" />
          <path d="M8 2.5v4" />
          <path d="M3 9.5h18" />
          <circle cx="8.5" cy="14" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="14" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'calendarSm':
      return (
        <svg {...props}>
          <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
          <path d="M16 2.5v4" />
          <path d="M8 2.5v4" />
          <path d="M3 9.5h18" />
        </svg>
      );
    case 'user':
      return (
        <svg {...props}>
          <circle cx="12" cy="8.5" r="3.75" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      );
    case 'graduationCap':
      return (
        <svg {...props}>
          <path d="M22 10L12 5 2 10l10 5 10-5z" />
          <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
        </svg>
      );
    case 'briefcase':
      return (
        <svg {...props}>
          <rect x="3" y="7" width="18" height="13" rx="2.5" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M3 12h18" />
        </svg>
      );
    case 'arrowLeft':
      return (
        <svg {...props}>
          <path d="M15 18l-6-6 6-6" />
        </svg>
      );
    case 'arrowRight':
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      );
    case 'chevronRight':
      return (
        <svg {...props}>
          <path d="M9 18l6-6-6-6" />
        </svg>
      );
    case 'chevronLeft':
      return (
        <svg {...props}>
          <path d="M15 18l-6-6 6-6" />
        </svg>
      );
    case 'chevronDown':
      return (
        <svg {...props}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      );
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.8-3.8" />
        </svg>
      );
    case 'send':
      return (
        <svg {...props}>
          <path d="M21 3L10 14" />
          <path d="M21 3l-6.5 18-3.5-7.5L3.5 10 21 3z" />
        </svg>
      );
    case 'paperclip':
      return (
        <svg {...props}>
          <path d="M21.44 11.05l-8.49 8.49a5.5 5.5 0 0 1-7.78-7.78l8.49-8.49a3.5 3.5 0 0 1 4.95 4.95l-8.49 8.49a1.5 1.5 0 0 1-2.12-2.12l7.78-7.78" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...props}>
          <path d="M21 12a9 9 0 1 1-2.64-6.36" />
          <path d="M21 3v5.5h-5.5" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...props}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'checkCircle':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12.5l2.3 2.3 4.7-5.1" />
        </svg>
      );
    case 'alertTriangle':
      return (
        <svg {...props}>
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <path d="M12 9v4" />
          <circle cx="12" cy="16.5" r="0.6" fill="currentColor" />
        </svg>
      );
    case 'xCircle':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M15 9l-6 6" />
          <path d="M9 9l6 6" />
        </svg>
      );
    case 'info':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4" />
          <circle cx="12" cy="8.2" r="0.6" fill="currentColor" />
        </svg>
      );
    case 'award':
      return (
        <svg {...props}>
          <circle cx="12" cy="8.5" r="5.5" />
          <path d="M8.5 13.5L7 21l5-2.5L17 21l-1.5-7.5" />
        </svg>
      );
    case 'book':
      return (
        <svg {...props}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case 'inbox':
      return (
        <svg {...props}>
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
        </svg>
      );
    case 'fileText':
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    case 'checkBig':
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" width={size} height={size} aria-hidden="true">
          <path d="M13 24.5l7.5 7.5L35 16.5" />
        </svg>
      );
    case 'users':
      return (
        <svg {...props}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'wifi':
      return (
        <svg {...props}>
          <path d="M5 12.55a11 11 0 0 1 14.08 0" />
          <path d="M1.42 9a16 16 0 0 1 21.16 0" />
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <circle cx="12" cy="20" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'wifiOff':
      return (
        <svg {...props}>
          <line x1="1" y1="1" x2="23" y2="23" />
          <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
          <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
          <path d="M10.71 5.05A16 16 0 0 1 22.58 9" />
          <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <circle cx="12" cy="20" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...props}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...props}>
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case 'userPlus':
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="8.5" cy="7" r="4" />
          <line x1="20" y1="8" x2="20" y2="14" />
          <line x1="17" y1="11" x2="23" y2="11" />
        </svg>
      );
    case 'filter':
      return (
        <svg {...props}>
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
      );
    default:
      return null;
  }
}

/**
 * Logo KelasKu — Filosofi: "Semua tugas kuliahmu, satu tempat"
 * Memadukan siluet topi toga akademik dan buku terbuka dalam squircle Liquid Glass
 */
export function KelasKuLogo({ size = 64, animated = false, idPrefix = 'kl' }) {
  return (
    <svg
      className={`kelasku-logo${animated ? ' kelasku-logo-animated' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Logo KelasKu"
    >
      <defs>
        <linearGradient id={`${idPrefix}-bg`} x1="8" y1="4" x2="88" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C7FF0" />
          <stop offset="50%" stopColor="#5D5FA8" />
          <stop offset="100%" stopColor="#3B3D78" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-sheen`} x1="14" y1="6" x2="72" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-bookL`} x1="22" y1="46" x2="48" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DDE2FF" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-bookR`} x1="48" y1="46" x2="74" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EEF0FF" />
          <stop offset="100%" stopColor="#C8CFFF" />
        </linearGradient>
      </defs>

      {/* Dasar Squircle Liquid Glass */}
      <rect x="4" y="4" width="88" height="88" rx="24" fill={`url(#${idPrefix}-bg)`} />
      <path
        d="M28 5H68C79.598 5 89 14.402 89 26V35C69 44 46 47 7 41V26C7 14.402 16.402 5 28 5Z"
        fill={`url(#${idPrefix}-sheen)`}
      />
      <rect x="5" y="5" width="86" height="86" rx="23" stroke="#FFFFFF" strokeOpacity="0.34" strokeWidth="1.5" />

      {/* Topi Toga / Atap Ruang Belajar (Akademik) */}
      <path
        className="logo-wing-top"
        d="M48 21L74 33L48 45L22 33L48 21Z"
        fill="#FFFFFF"
      />
      <path
        d="M32 38V46.5C32 50.5 39.2 53.5 48 53.5C56.8 53.5 64 50.5 64 46.5V38"
        stroke="#DCE1FF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Buku Terbuka (Semua Tugas dalam Satu Tempat) */}
      <path
        className="logo-wing-bottom"
        d="M22 50C22 48.3431 23.3431 47 25 47H37C43.0751 47 48 51.9249 48 58V74C48 74 41.5 69.2 33 69.2H25C23.3431 69.2 22 67.8569 22 66.2V50Z"
        fill={`url(#${idPrefix}-bookL)`}
      />
      <path
        className="logo-wing-bottom"
        d="M74 50C74 48.3431 72.6569 47 71 47H59C52.9249 47 48 51.9249 48 58V74C48 74 54.5 69.2 63 69.2H71C72.6569 69.2 74 67.8569 74 66.2V50Z"
        fill={`url(#${idPrefix}-bookR)`}
      />
    </svg>
  );
}
