import React, { useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { isDeadlineLewat } from '../utils/format';

export default function SubmitFormPage() {
  const { id, tugasId } = useParams();
  const navigate = useNavigate();
  const { classes, assignments, submissions, user, saveSubmission, getDraft, saveDraft, clearDraft, showDialog, showToast } = useApp();
  const fileInputRef = useRef(null);

  const kelas = classes.find(k => k.id === id);
  const tugas = assignments.find(a => a.id === tugasId && a.kelasId === id);
  const existing = submissions[tugasId];
  const draft = getDraft(tugasId);

  const [nama, setNama] = useState(draft.nama ?? existing?.nama ?? '');
  const [npm, setNpm] = useState(draft.npm ?? existing?.npm ?? '');
  const [jawaban, setJawaban] = useState(draft.jawaban ?? existing?.jawaban ?? '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [errors, setErrors] = useState({ nama: '', npm: '', jawaban: '', berkas: '' });
  const [loading, setLoading] = useState(false);

  // Guru tidak menggunakan form kumpul tugas mahasiswa
  if (user?.role === 'guru') {
    return <Navigate to={`/kelas/${id}/tugas/${tugasId}`} replace />;
  }

  if (!kelas || !tugas) {
    return (
      <div className="not-found">
        <span className="icon"><Icon name="fileText" size={26} /></span>
        <h2>Tugas Tidak Ditemukan</h2>
        <Link to="/kelas" className="btn btn-primary">Kembali ke Daftar Kelas</Link>
      </div>
    );
  }

  const lewat = isDeadlineLewat(tugas.deadline);

  const validasiNama = (v = nama) => {
    const val = v.trim();
    if (!val) return 'Nama lengkap wajib diisi.';
    if (val.length < 3) return 'Nama minimal 3 karakter.';
    return '';
  };

  const validasiNpm = (v = npm) => {
    const val = v.trim();
    if (!val) return 'NPM wajib diisi.';
    if (!/^\d{8}$/.test(val)) return 'NPM harus 8 digit angka.';
    return '';
  };

  const validasiJawaban = (v = jawaban, f = selectedFile) => {
    const hasExistingFile = Boolean(existing?.fileUrl);
    if (!v.trim() && !f && !hasExistingFile) return 'Isi jawaban atau unggah berkas terlebih dahulu.';
    return '';
  };

  const validasiBerkas = (file) => {
    if (!file) return '';
    const allowed = ['.pdf', '.docx', '.zip'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowed.includes(ext)) return `Tipe berkas tidak diizinkan. Hanya ${allowed.join(', ')}.`;
    if (file.size > 4 * 1024 * 1024) return 'Ukuran berkas maksimal 4 MB.';
    return '';
  };

  const isFormValid =
    !validasiNama() && !validasiNpm() && !validasiJawaban() && !validasiBerkas(selectedFile);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    const err = validasiBerkas(file);
    if (err) {
      setErrors(prev => ({ ...prev, berkas: err }));
      setSelectedFile(null);
      e.target.value = '';
    } else {
      setErrors(prev => ({ ...prev, berkas: '', jawaban: '' }));
      setSelectedFile(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErr = {
      nama: validasiNama(),
      npm: validasiNpm(),
      jawaban: validasiJawaban(),
      berkas: validasiBerkas(selectedFile)
    };
    setErrors(nextErr);
    if (Object.values(nextErr).some(Boolean)) {
      showToast('Periksa kembali isian form Anda.', 'error');
      return;
    }

    showDialog({
      judul: 'Kirim Tugas?',
      pesan: 'Kirim tugas sekarang? Anda masih dapat mengirim ulang jika diperlukan.',
      labelBatal: 'Batal',
      labelOk: 'Ya, Kirim',
      onOk: () => {
        setLoading(true);
        setTimeout(async () => {
          try {
            await saveSubmission(tugasId, {
              nama: nama.trim(),
              npm: npm.trim(),
              jawaban: jawaban.trim(),
              file: selectedFile,
              waktuKirim: new Date().toISOString(),
              status: lewat ? 'terlambat' : 'terkirim'
            });
            clearDraft(tugasId);
            navigate(`/kelas/${id}/tugas/${tugasId}/selesai`, { replace: true });
          } catch (err) {
            showToast(err.message, 'error');
          } finally {
            setLoading(false);
          }
        }, 900);
      }
    });
  };

  return (
    <div className="page-stack" style={{ gap: 'var(--space-md)' }}>
      {loading && (
        <div className="loading-overlay" aria-live="polite">
          <div className="spinner" />
          <span>Mengirim tugas...</span>
        </div>
      )}

      <div className="glass-panel" style={{ padding: 'var(--space-md) var(--space-lg)', borderRadius: 'var(--radius-xl)' }}>
        <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{tugas.judul}</div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 2 }}>{kelas.nama}</div>
      </div>

      {lewat && (
        <div className="alert alert-warning" role="alert">
          <span className="alert-icon"><Icon name="alertTriangle" size={17} /></span>
          <div><strong>Batas waktu sudah lewat.</strong> Tugas akan ditandai terlambat jika dikirim sekarang.</div>
        </div>
      )}

      <form className="card" style={{ padding: 'var(--space-lg)' }} onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="nama">Nama Lengkap <span className="required">*</span></label>
          <input
            id="nama"
            type="text"
            className={`form-input${errors.nama ? ' error' : ''}`}
            placeholder="Masukkan nama lengkap Anda"
            value={nama}
            onChange={(e) => {
              setNama(e.target.value);
              saveDraft(tugasId, { nama: e.target.value });
              setErrors(prev => ({ ...prev, nama: '' }));
            }}
            onBlur={() => setErrors(prev => ({ ...prev, nama: validasiNama() }))}
          />
          <span className="form-error" role="alert">{errors.nama}</span>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="npm">NPM <span className="required">*</span></label>
          <input
            id="npm"
            type="text"
            inputMode="numeric"
            maxLength={8}
            className={`form-input${errors.npm ? ' error' : ''}`}
            placeholder="Masukkan 8 digit NPM"
            value={npm}
            onChange={(e) => {
              const clean = e.target.value.replace(/\D/g, '').slice(0, 8);
              setNpm(clean);
              saveDraft(tugasId, { npm: clean });
              setErrors(prev => ({ ...prev, npm: '' }));
            }}
            onBlur={() => setErrors(prev => ({ ...prev, npm: validasiNpm() }))}
          />
          <span className="form-error" role="alert">{errors.npm}</span>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="jawaban">
            Jawaban / Catatan <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(wajib jika tidak ada berkas)</span>
          </label>
          <textarea
            id="jawaban"
            maxLength={500}
            className={`form-textarea${errors.jawaban ? ' error' : ''}`}
            placeholder="Tuliskan jawaban atau catatan Anda di sini..."
            value={jawaban}
            onChange={(e) => {
              setJawaban(e.target.value);
              saveDraft(tugasId, { jawaban: e.target.value });
              setErrors(prev => ({ ...prev, jawaban: '' }));
            }}
            onBlur={() => setErrors(prev => ({ ...prev, jawaban: validasiJawaban() }))}
          />
          <div className={`char-counter${jawaban.length >= 480 ? ' maks' : ''}`}>{jawaban.length}/500</div>
          <span className="form-error" role="alert">{errors.jawaban}</span>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="berkas">
            Berkas Tugas <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(opsional, .pdf .docx .zip, maks 4 MB)</span>
          </label>
          <input
            ref={fileInputRef}
            id="berkas"
            type="file"
            accept=".pdf,.docx,.zip"
            className={`form-input${errors.berkas ? ' error' : ''}`}
            style={{ height: 'auto', padding: 10 }}
            onChange={handleFileChange}
          />
          {selectedFile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: 'var(--primary-light)', borderRadius: 'var(--radius-md)', marginTop: 6, color: 'var(--primary-dark)' }}>
              <Icon name="paperclip" size={16} />
              <span style={{ flex: 1, fontSize: 'var(--text-sm)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
              </span>
              <button
                type="button"
                style={{ color: 'var(--danger)', fontWeight: 600, fontSize: 'var(--text-sm)' }}
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
              >
                Hapus
              </button>
            </div>
          )}
          {!selectedFile && existing?.namaBerkas && existing?.fileUrl && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: 'rgba(232, 235, 250, 0.72)', borderRadius: 'var(--radius-md)', marginTop: 6, color: 'var(--primary-dark)' }}>
              <Icon name="paperclip" size={16} />
              <span style={{ flex: 1, fontSize: 'var(--text-sm)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Berkas saat ini: {existing.namaBerkas}
              </span>
              <a
                href={`${existing.fileUrl}?download=1&name=${encodeURIComponent(existing.namaBerkas)}`}
                download={existing.namaBerkas}
                style={{ color: 'var(--primary-dark)', fontWeight: 700, fontSize: 'var(--text-sm)', whiteSpace: 'nowrap' }}
              >
                Unduh
              </a>
            </div>
          )}
          <span className="form-error" role="alert">{errors.berkas}</span>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={!isFormValid}>
          Kirim Tugas
        </button>
      </form>
    </div>
  );
}
