import React, { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import StatusBadge from '../components/StatusBadge';
import { formatTanggal, isDeadlineLewat } from '../utils/format';

export default function AssignmentDetailPage() {
  const { id, tugasId } = useParams();
  const { classes, assignments, submissions, getStatus, user, gradeSubmission, showToast } = useApp();

  const isTeacher = user?.role === 'guru';
  const assignedClassId = user?.assignedClassId || 'imk';

  const kelas = classes.find(k => k.id === id);
  const tugas = assignments.find(a => a.id === tugasId && a.kelasId === id);
  const submission = submissions[tugasId] || null;

  const [nilaiInput, setNilaiInput] = useState(submission?.nilai != null ? String(submission.nilai) : '');
  const [catatanInput, setCatatanInput] = useState(submission?.catatanGuru || '');
  const [savingGrade, setSavingGrade] = useState(false);

  // Sinkronkan input penilaian saat berpindah tugas atau saat data masuk real-time
  useEffect(() => {
    setNilaiInput(submission?.nilai != null ? String(submission.nilai) : '');
    setCatatanInput(submission?.catatanGuru || '');
  }, [tugasId, submission?.nilai, submission?.catatanGuru]);

  if (isTeacher && id !== assignedClassId) {
    return <Navigate to={`/kelas/${assignedClassId}`} replace />;
  }

  if (!kelas || !tugas) {
    return (
      <div className="not-found">
        <span className="icon"><Icon name="fileText" size={26} /></span>
        <h2>Tugas Tidak Ditemukan</h2>
        <p>Tugas yang dimaksud tidak ada atau sudah dihapus.</p>
        <Link to={`/kelas/${id}`} className="btn btn-primary">Kembali ke Kelas</Link>
      </div>
    );
  }

  const status = getStatus(tugas);
  const lewat = isDeadlineLewat(tugas.deadline);
  const paragraphs = tugas.deskripsi.split('\n').filter(line => line.trim());

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    const num = Number(nilaiInput);
    if (nilaiInput.trim() === '' || Number.isNaN(num) || num < 0 || num > tugas.poin) {
      showToast(`Nilai harus antara 0 sampai ${tugas.poin}.`, 'error');
      return;
    }
    setSavingGrade(true);
    try {
      await gradeSubmission(tugasId, { nilai: num, catatanGuru: catatanInput });
      showToast('Nilai berhasil disimpan!', 'sukses');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingGrade(false);
    }
  };

  return (
    <div className="page-stack">
      {/* Header Tugas */}
      <section className="glass-panel" style={{ padding: 'var(--space-lg)', borderRadius: 'var(--radius-xl)' }}>
        <div className="meta-inline" style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--primary-dark)', marginBottom: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: kelas.warna, display: 'inline-block' }} />
          <span>{kelas.nama}</span>
        </div>
        <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-md)' }}>{tugas.judul}</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 14px', alignItems: 'center' }}>
          <StatusBadge status={status} />
          <span className="meta-inline" style={{ fontSize: 'var(--text-sm)', color: lewat && status === 'belum' ? 'var(--danger)' : 'var(--text-muted)', fontWeight: lewat && status === 'belum' ? 600 : 400 }}>
            <Icon name={lewat && status === 'belum' ? 'alertTriangle' : 'calendarSm'} size={15} />
            <span>Batas: {formatTanggal(tugas.deadline)}</span>
          </span>
          <span className="meta-inline" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            <Icon name="award" size={15} />
            <span>{tugas.poin} poin</span>
          </span>
        </div>
      </section>

      {/* Instruksi */}
      <section className="card" style={{ padding: 'var(--space-lg)' }}>
        <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 'var(--space-md)' }}>Instruksi Tugas</h3>
        {paragraphs.map((p, idx) => (
          <p key={idx} style={{ marginBottom: idx === paragraphs.length - 1 ? 0 : 'var(--space-sm)' }}>{p}</p>
        ))}
      </section>

      {/* Ringkasan Jawaban */}
      {status !== 'belum' && submission && (
        <section className="glass-panel" style={{ padding: 'var(--space-lg)', borderRadius: 'var(--radius-lg)', background: 'rgba(232, 235, 250, 0.72)' }}>
          <h4 className="meta-inline" style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: 'var(--space-sm)' }}>
            <Icon name="checkCircle" size={16} />
            <span>{isTeacher ? `Kiriman dari ${submission.nama} (${submission.npm})` : 'Jawaban Sudah Dikirim'}</span>
          </h4>
          <p style={{ fontSize: 'var(--text-sm)', marginBottom: 4 }}><strong>Waktu kirim:</strong> {formatTanggal(submission.waktuKirim)}</p>
          {submission.jawaban && <p style={{ fontSize: 'var(--text-sm)', marginBottom: 4 }}><strong>Jawaban:</strong> {submission.jawaban}</p>}
          {submission.namaBerkas && (
            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p className="meta-inline" style={{ fontSize: 'var(--text-sm)', marginBottom: 0 }}>
                <Icon name="paperclip" size={14} /> <strong>Berkas:</strong> {submission.namaBerkas}
              </p>
              {submission.fileUrl ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <a
                    href={`${submission.fileUrl}?download=1&name=${encodeURIComponent(submission.namaBerkas)}`}
                    download={submission.namaBerkas}
                    className={`btn ${isTeacher ? 'btn-teacher' : 'btn-primary'}`}
                    style={{ minHeight: 40, fontSize: 'var(--text-sm)', padding: '0 14px' }}
                  >
                    <Icon name="fileText" size={15} />
                    <span>Unduh Berkas</span>
                  </a>
                  <a
                    href={submission.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                    style={{ minHeight: 40, fontSize: 'var(--text-sm)', padding: '0 14px' }}
                  >
                    <span>Lihat</span>
                  </a>
                </div>
              ) : (
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--warning)', margin: 0 }}>
                  File fisik belum tersimpan (dikirim sebelum fitur upload file aktif). Silakan unggah ulang melalui tombol Kirim Ulang.
                </p>
              )}
            </div>
          )}
          {submission.nilai != null && (
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(98, 100, 167, 0.16)' }}>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--success)', fontWeight: 700 }}>
                Nilai: {submission.nilai} / {tugas.poin}
              </p>
              {submission.catatanGuru && (
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 2 }}>
                  Catatan Guru: {submission.catatanGuru}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* Aksi khusus Guru: Beri Nilai */}
      {isTeacher ? (
        submission ? (
          <form className="card" style={{ padding: 'var(--space-lg)' }} onSubmit={handleSaveGrade}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 'var(--space-md)' }}>
              Penilaian Guru
            </h3>
            <div className="form-group">
              <label className="form-label" htmlFor="grade-score">
                Nilai (maks {tugas.poin}) <span className="required">*</span>
              </label>
              <input
                id="grade-score"
                type="number"
                min={0}
                max={tugas.poin}
                className="form-input"
                value={nilaiInput}
                onChange={(e) => setNilaiInput(e.target.value)}
                placeholder={`0 - ${tugas.poin}`}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="grade-note">Catatan / Umpan Balik</label>
              <textarea
                id="grade-note"
                className="form-textarea"
                style={{ minHeight: 84 }}
                value={catatanInput}
                onChange={(e) => setCatatanInput(e.target.value)}
                placeholder="Berikan catatan singkat untuk mahasiswa..."
              />
            </div>
            <button type="submit" className="btn btn-teacher btn-block" disabled={savingGrade}>
              {savingGrade ? 'Menyimpan...' : 'Simpan Nilai'}
            </button>
          </form>
        ) : (
          <div className="alert alert-warning">
            <span className="alert-icon"><Icon name="info" size={16} /></span>
            <span>Belum ada kiriman tugas dari mahasiswa untuk dinilai.</span>
          </div>
        )
      ) : (
        /* Aksi Mahasiswa */
        <div className="list-col">
          {status === 'belum' ? (
            <Link to={`/kelas/${id}/tugas/${tugasId}/kumpul`} className="btn btn-primary btn-block">
              Kerjakan Tugas
            </Link>
          ) : (
            <>
              <Link to={`/kelas/${id}/tugas/${tugasId}/kumpul`} className="btn btn-secondary btn-block">
                Kirim Ulang
              </Link>
              <Link to={`/kelas/${id}`} className="btn btn-secondary btn-block">
                Kembali ke Kelas
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
