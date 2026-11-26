import React from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from './Icons';

export default function ToastContainer() {
  const { toasts } = useApp();

  return (
    <div id="toast-container" role="status" aria-live="polite">
      {toasts.map(t => {
        const iconName = t.tipe === 'sukses' ? 'checkCircle' : t.tipe === 'error' ? 'xCircle' : 'info';
        return (
          <div key={t.id} className={`toast ${t.tipe}`}>
            <span className="toast-icon" aria-hidden="true">
              <Icon name={iconName} size={18} />
            </span>
            <span>{t.pesan}</span>
          </div>
        );
      })}
    </div>
  );
}
