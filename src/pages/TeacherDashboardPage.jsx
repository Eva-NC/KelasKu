import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { getInisial } from '../utils/format';

// Portal Guru / Dosen — Kelola kelas, buat tugas baru, pantau & nilai pengumpulan mahasiswa

export default function TeacherDashboardPage() {
  const { user, classes, assignments, submissions, createAssignment, showToast } = useApp();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [kelasId, setKelasId] = useState(classes[0]?.id || 'imk');
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [deadline, setDeadline] = useState('2026-12-03T23:59');
  const [poin, setPoin] = useState('100');
  const [submitting, setSubmitting] = useState(false);

  const scopedSubs = assignments.map(a => submissions[a.id]).filter(Boolean);
  const totalTerkumpul = scopedSubs.length;
  const perluDinilai = scopedSubs.filter(s => s.nilai == null).length;

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!judul.trim() || !deadline) {
      showToast('Judul tugas dan batas waktu wajib diisi.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await createAssignment({
        kelasId: kelasId || classes[0]?.id || 'imk',
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        deadline: `${deadline}:00`,
        poin: Number(poin) || 100
      });
      showToast('Tugas baru berhasil dipublikasikan!', 'sukses');
      setJudul('');
      setDeskripsi('');
      setShowCreateForm(false);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-stack">
      {/* Hero Guru Liquid Glass */}
      <section className="glass-panel hero-glass teacher">
        <div className="sapaan-nama">Halo, {user?.nama || 'Syahdu Zahara'}</div>
        <div className="sapaan-info">
          NIDN {user?.nidn || '00112233'} · {user?.bidang || 'Interaksi Manusia & Komputer'}
        </div>

        <div className="cal-summary-row" style={{ marginTop: 'var(--space-md)' }}>
          <div className="card" style={{ padding: '10px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{assignments.length}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Tugas</div>
          </div>
          <div className="card" style={{ padding: '10px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--success)' }}>{totalTerkumpul}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Terkumpul</div>
          </div>
          <div className="card" style={{ padding: '10px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--teacher)' }}>{perluDinilai}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Belum Dinilai</div>
          </div>
        </div>
      </section>

      {/* Tombol / Form Buat Tugas Baru */}
      <section>
        <button
          type="button"
          className={`btn ${showCreateForm ? 'btn-secondary' : 'btn-teacher'} btn-block`}
          onClick={() => setShowCreateForm(v => !v)}
        >
          <Icon name="plus" size={18} />
          <span>{showCreateForm ? 'Tutup Form Tugas' : 'Buat Tugas Baru'}</span>
        </button>

        {showCreateForm && (
          <form className="card" style={{ padding: 'var(--space-lg)', marginTop: 'var(--space-md)' }} onSubmit={handleCreateTask}>
            <div className="form-group">
              <label className="form-label" htmlFor="t-kelas">Mata Kuliah <span className="required">*</span></label>
              <select
                id="t-kelas"
                className="form-select"
                value={kelasId}
                onChange={(e) => setKelasId(e.target.value)}
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.nama}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="t-judul">Judul Tugas <span className="required">*</span></label>
              <input
                id="t-judul"
                type="text"
                className="form-input"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Latihan Desain Class Diagram"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="t-desc">Instruksi Tugas</label>
              <textarea
                id="t-desc"
                className="form-textarea"
                style={{ minHeight: 88 }}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Jelaskan langkah pengerjaan dan format pengumpulan..."
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: 'var(--space-sm)' }}>
              <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="form-label" htmlFor="t-deadline">Batas Waktu <span className="required">*</span></label>
                <input
                  id="t-deadline"
                  type="datetime-local"
                  className="form-input"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="form-label" htmlFor="t-poin">Poin</label>
                <input
                  id="t-poin"
                  type="number"
                  min={10}
                  max={200}
                  className="form-input"
                  value={poin}
                  onChange={(e) => setPoin(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-teacher btn-block" disabled={submitting}>
              {submitting ? 'Memublikasikan...' : 'Publikasikan Tugas'}
            </button>
          </form>
        )}
      </section>

      {/* Daftar Kelas */}
      <section>
        <div className="section-head">
          <h2 className="section-title">Daftar Kelas</h2>
          <span className="section-count">{classes.length} kelas</span>
        </div>

        <div className="list-col">
          {classes.map(k => {
            const jumlahTugas = assignments.filter(a => a.kelasId === k.id).length;
            return (
              <Link key={k.id} to={`/kelas/${k.id}`} className="card card-clickable">
                <div className="kelas-card-inner">
                  <div className="kelas-tile" style={{ background: k.warna }} aria-hidden="true">
                    {getInisial(k.nama)}
                  </div>
                  <div className="kelas-info">
                    <div className="kelas-nama">{k.nama}</div>
                    <div className="kelas-dosen">{k.mahasiswa} mahasiswa · {jumlahTugas} tugas</div>
                  </div>
                  <div className="kelas-right">
                    <Icon name="chevronRight" size={18} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
