import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import StatusBadge from '../components/StatusBadge';
import { formatTanggal, isDeadlineLewat } from '../utils/format';

export default function AllAssignmentsPage() {
  const { assignments, classes, submissions, getStatus } = useApp();
  const [filter, setFilter] = useState('belum'); // 'semua' | 'belum' | 'sudah'

  const { semua, belum, sudah } = useMemo(() => {
    const mapped = assignments.map(a => ({
      ...a,
      status: getStatus(a),
      sub: submissions[a.id],
      kelas: classes.find(k => k.id === a.kelasId)
    }));
    const sortedBelum = mapped
      .filter(a => a.status === 'belum')
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    const sortedSudah = mapped
      .filter(a => a.status !== 'belum')
      .sort((a, b) => new Date(b.sub?.waktuKirim || 0) - new Date(a.sub?.waktuKirim || 0));

    return {
      semua: [...sortedBelum, ...sortedSudah],
      belum: sortedBelum,
      sudah: sortedSudah
    };
  }, [assignments, classes, submissions, getStatus]);

  const activeList = filter === 'semua' ? semua : filter === 'belum' ? belum : sudah;
  const pct = semua.length > 0 ? Math.round((sudah.length / semua.length) * 100) : 0;

  return (
    <div className="page-stack" style={{ gap: 'var(--space-md)' }}>
      {/* Kartu Progres Ringkas */}
      <section className="glass-panel task-progress-card" aria-label="Ringkasan progres tugas">
        <div className="task-progress-top">
          <div>
            <div style={{ fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--text)' }}>
              {sudah.length} dari {semua.length} tugas selesai
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
              {belum.length} tugas menunggu dikumpulkan
            </div>
          </div>
          <Link to="/kalender" className="hero-cal-btn">
            <Icon name="calendarSm" size={15} />
            <span>Kalender</span>
          </Link>
        </div>
        <div className="task-progress-track" aria-hidden="true">
          <div className="task-progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </section>

      {/* Segmented Filter Rapi */}
      <div className="tabs" role="tablist" aria-label="Filter status tugas">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'belum'}
          className={`tab-btn${filter === 'belum' ? ' active' : ''}`}
          onClick={() => setFilter('belum')}
        >
          Belum ({belum.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'sudah'}
          className={`tab-btn${filter === 'sudah' ? ' active' : ''}`}
          onClick={() => setFilter('sudah')}
        >
          Terkirim ({sudah.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'semua'}
          className={`tab-btn${filter === 'semua' ? ' active' : ''}`}
          onClick={() => setFilter('semua')}
        >
          Semua ({semua.length})
        </button>
      </div>

      {/* Daftar Tugas Rapi */}
      {activeList.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">
            <Icon name={filter === 'belum' ? 'checkCircle' : 'inbox'} size={26} />
          </span>
          <p>{filter === 'belum' ? 'Semua tugas sudah dikumpulkan!' : 'Belum ada tugas di kategori ini.'}</p>
        </div>
      ) : (
        <div className="list-col">
          {activeList.map(t => {
            const lewat = isDeadlineLewat(t.deadline) && t.status === 'belum';
            return (
              <Link
                key={t.id}
                to={`/kelas/${t.kelasId}/tugas/${t.id}`}
                className="card card-clickable clean-task-card"
                aria-label={t.judul}
              >
                <div className="clean-task-accent" style={{ background: t.kelas?.warna || 'var(--primary)' }} aria-hidden="true" />
                <div className="clean-task-body">
                  <div className="clean-task-head">
                    <span className="clean-task-course">{t.kelas?.nama || t.kelasId}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <div className="clean-task-title">{t.judul}</div>
                  <div className={`clean-task-foot${lewat ? ' lewat' : ''}`}>
                    <span className="meta-inline">
                      <Icon name={lewat ? 'alertTriangle' : 'calendarSm'} size={14} />
                      <span>{formatTanggal(t.deadline)}</span>
                    </span>
                    <span className="meta-inline">
                      <Icon name="award" size={14} />
                      <span>{t.poin} poin</span>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
