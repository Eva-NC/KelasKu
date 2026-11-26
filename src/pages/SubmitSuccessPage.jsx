import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import StatusBadge from '../components/StatusBadge';
import { formatTanggal } from '../utils/format';

export default function SubmitSuccessPage() {
  const { id, tugasId } = useParams();
  const { classes, assignments, submissions } = useApp();

  const kelas = classes.find(k => k.id === id);
  const tugas = assignments.find(a => a.id === tugasId);
  const submission = submissions[tugasId];

  if (!submission || !kelas || !tugas) {
    return <Navigate to="/kelas" replace />;
  }

  return (
    <div className="page-stack" style={{ alignItems: 'center', paddingTop: 'var(--space-xl)' }}>
      <div className="success-icon-wrap" aria-hidden="true">
        <Icon name="checkBig" size={44} />
      </div>

      <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--success)', textAlign: 'center' }}>
        Tugas Berhasil Dikirim!
      </h1>

      <section className="glass-panel" style={{ width: '100%', padding: 'var(--space-lg)', borderRadius: 'var(--radius-xl)' }}>
        <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, paddingBottom: 'var(--space-sm)', marginBottom: 'var(--space-md)', borderBottom: '1px solid var(--border)' }}>
          Ringkasan Pengumpulan
        </h3>
        {[
          ['Tugas', tugas.judul],
          ['Kelas', kelas.nama],
          ['Nama', submission.nama],
          ['NPM', submission.npm],
          ['Jawaban', submission.jawaban ? (submission.jawaban.length > 60 ? `${submission.jawaban.slice(0, 60)}...` : submission.jawaban) : '-'],
          ...(submission.namaBerkas ? [['Berkas', submission.namaBerkas]] : []),
          ['Waktu Kirim', formatTanggal(submission.waktuKirim)]
        ].map(([label, val]) => (
          <div key={label} style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 10, fontSize: 'var(--text-sm)' }}>
            <span style={{ color: 'var(--text-muted)', minWidth: 96, flexShrink: 0 }}>{label}</span>
            <span style={{ color: 'var(--text)', fontWeight: 500, wordBreak: 'break-word' }}>{val}</span>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 'var(--space-sm)', fontSize: 'var(--text-sm)', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)', minWidth: 96, flexShrink: 0 }}>Status</span>
          <StatusBadge status={submission.status} />
        </div>
        {submission.fileUrl && (
          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <a
              href={`${submission.fileUrl}?download=1&name=${encodeURIComponent(submission.namaBerkas || 'berkas')}`}
              download={submission.namaBerkas || 'berkas'}
              className="btn btn-primary"
              style={{ flex: 1, minHeight: 42, fontSize: 'var(--text-sm)' }}
            >
              <Icon name="fileText" size={16} />
              <span>Unduh Berkas</span>
            </a>
            <a
              href={submission.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ minHeight: 42, fontSize: 'var(--text-sm)' }}
            >
              <span>Lihat</span>
            </a>
          </div>
        )}
      </section>

      <div className="list-col" style={{ width: '100%' }}>
        <Link to={`/kelas/${id}`} className="btn btn-primary btn-block">Kembali ke Kelas</Link>
        <Link to="/tugas" className="btn btn-secondary btn-block">Lihat Semua Tugas</Link>
      </div>
    </div>
  );
}
