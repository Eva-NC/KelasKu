import React from 'react';
import { Icon } from './Icons';

const labelMap = {
  belum: 'Belum Dikumpulkan',
  terkirim: 'Terkirim',
  terlambat: 'Terlambat'
};

const iconNameMap = {
  belum: 'clock',
  terkirim: 'checkCircle',
  terlambat: 'alertTriangle'
};

export default function StatusBadge({ status }) {
  const label = labelMap[status] || status;
  const iconName = iconNameMap[status];

  return (
    <span className={`status-badge ${status}`} aria-label={`Status: ${label}`}>
      {iconName && <Icon name={iconName} size={14} />}
      <span>{label}</span>
    </span>
  );
}
