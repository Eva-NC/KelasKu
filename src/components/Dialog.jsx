import React from 'react';
import { useApp } from '../context/AppContext';

export default function Dialog() {
  const { dialog, closeDialog } = useApp();
  if (!dialog) return null;

  const { judul, pesan, labelBatal = 'Batal', labelOk = 'Ya', onOk, onBatal } = dialog;

  const handleCancel = () => {
    closeDialog();
    onBatal?.();
  };

  const handleOk = () => {
    closeDialog();
    onOk?.();
  };

  return (
    <div
      className="dialog-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCancel();
      }}
    >
      <div className="dialog-box">
        <div className="dialog-title" id="dialog-title">{judul}</div>
        <div className="dialog-message">{pesan}</div>
        <div className="dialog-actions">
          <button type="button" className="btn btn-secondary" onClick={handleCancel}>
            {labelBatal}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleOk} autoFocus>
            {labelOk}
          </button>
        </div>
      </div>
    </div>
  );
}
