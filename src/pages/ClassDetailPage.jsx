import React, { useState, useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import StatusBadge from '../components/StatusBadge';
import ChatTab from './ChatTab';
import { formatTanggal, getInisial, isDeadlineLewat } from '../utils/format';

export default function ClassDetailPage() {
  const { id } = useParams();
  const { classes, assignments, getStatus, user, createAssignment, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('tugas');

  // Form buat tugas khusus Guru di kelas yang diampu (IMK)
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [deadline, setDeadline] = useState('2026-12-03T23:59');
  const [poin, setPoin] = useState('100');
  const [creating, setCreating] = useState(false);

  const isTeacher = user?.role === 'guru';
  const assignedClassId = user?.assignedClassId || 'imk';

  // Pembatasan akses: Guru hanya boleh mengakses kelas IMK
  if (isTeacher && id !== assignedClassId) {
    return <Navigate to={`/kelas/${assignedClassId}`} replace />;
  }

  const kelas = classes.find(k => k.id === id);

  const kelasTugas = useMemo(() => {
    return assignments
      .filter(a => a.kelasId === id)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  }, [assignments, id]);

  if (!kelas) {
    return (
      <div className="not-found">
        <span className="icon"><Icon name="book" size={26} /></span>
        <h2>Kelas Tidak Ditemukan</h2>
        <p>Kelas dengan ID &quot;{id}&quot; tidak ada.</p>
        <Link to={isTeacher ? `/kelas/${assignedClassId}` : '/kelas'} className="btn btn-primary">
          Kembali ke Kelas
        </Link>
      </div>
    );
  }

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!judul.trim() || !deadline) {
      showToast('Judul tugas dan batas waktu wajib diisi.', 'error');
      return;
    }
    setCreating(true);
    try {
      await createAssignment({
        kelasId: id,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        deadline: `${deadline}:00`,
        poin: Number(poin) || 100
      });
      showToast('Tugas baru untuk kelas IMK berhasil dibuat!', 'sukses');
      setJudul('');
      setDeskripsi('');
      setShowCreateForm(false);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="page-stack" style={{ gap: 'var(--space-md)' }}>
      {/* Header Kelas */}
      <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', padding: 'var(--space-md) var(--space-lg)', borderRadius: 'var(--radius-xl)' }}>
        <div className="kelas-tile kelas-tile-lg" style={{ background: kelas.warna }} aria-hidden="true">
          {getInisial(kelas.nama)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text)' }}>{kelas.nama}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 4 }}>
            <span>{kelas.dosen}</span>
            <span className="meta-inline">
              <Icon name="users" size={14} /> {kelas.mahasiswa} mahasiswa
            </span>
          </div>
        </div>
      </div>

      {/* Tombol Buat Tugas Cepat (Khusus Guru di kelas IMK) */}
      {isTeacher && (
        <section>
          <button
            type="button"
            className={`btn ${showCreateForm ? 'btn-secondary' : 'btn-teacher'} btn-block`}
            onClick={() => setShowCreateForm(v => !v)}
          >
            <Icon name="plus" size={18} />
            <span>{showCreateForm ? 'Tutup Form Tugas' : 'Buat Tugas Baru (IMK)'}</span>
          </button>

          {showCreateForm && (
            <form className="card" style={{ padding: 'var(--space-lg)', marginTop: 'var(--space-sm)' }} onSubmit={handleCreateTask}>
              <div className="form-group">
                <label className="form-label" htmlFor="imk-judul">Judul Tugas <span className="required">*</span></label>
                <input
                  id="imk-judul"
                  type="text"
                  className="form-input"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Contoh: Evaluasi Heuristik Prototipe"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="imk-desc">Instruksi Tugas</label>
                <textarea
                  id="imk-desc"
                  className="form-textarea"
                  style={{ minHeight: 84 }}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Jelaskan instruksi pengerjaan tugas..."
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 96px', gap: 'var(--space-sm)' }}>
                <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="form-label" htmlFor="imk-deadline">Batas Waktu <span className="required">*</span></label>
                  <input
                    id="imk-deadline"
                    type="datetime-local"
                    className="form-input"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="form-label" htmlFor="imk-poin">Poin</label>
                  <input
                    id="imk-poin"
                    type="number"
                    min={10}
                    max={200}
                    className="form-input"
                    value={poin}
                    onChange={(e) => setPoin(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-teacher btn-block" disabled={creating}>
                {creating ? 'Menyimpan...' : 'Publikasikan Tugas'}
              </button>
            </form>
          )}
        </section>
      )}

      {/* Tabs */}
      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'tugas'}
          className={`tab-btn${activeTab === 'tugas' ? ' active' : ''}`}
          onClick={() => setActiveTab('tugas')}
        >
          <Icon name="tasks" size={17} />
          <span>Tugas</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'chat'}
          className={`tab-btn${activeTab === 'chat' ? ' active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          <Icon name="chat" size={17} />
          <span>Percakapan</span>
        </button>
      </div>

      {activeTab === 'tugas' ? (
        <div className="list-col">
          {kelasTugas.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon"><Icon name="inbox" size={26} /></span>
              <p>Belum ada tugas di kelas ini.</p>
            </div>
          ) : (
            kelasTugas.map(tugas => {
              const status = getStatus(tugas);
              const lewat = isDeadlineLewat(tugas.deadline);
              return (
                <Link key={tugas.id} to={`/kelas/${id}/tugas/${tugas.id}`} className="card card-clickable tugas-card">
                  <div className="tugas-card-title">{tugas.judul}</div>
                  <div className={`tugas-card-deadline${lewat && status === 'belum' ? ' lewat' : ''}`}>
                    <Icon name={lewat && status === 'belum' ? 'alertTriangle' : 'calendarSm'} size={15} />
                    <span>Batas: {formatTanggal(tugas.deadline)}</span>
                  </div>
                  <div className="tugas-card-footer">
                    <StatusBadge status={status} />
                    <span className="tugas-poin">
                      <Icon name="award" size={14} /> {tugas.poin} poin
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      ) : (
        <ChatTab kelasId={id} />
      )}
    </div>
  );
}
