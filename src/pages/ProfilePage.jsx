import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { getInisial } from '../utils/format';

export default function ProfilePage() {
  const { user, chatName, setChatName, resetDemo, logout, showDialog, showToast } = useApp();
  const navigate = useNavigate();

  const isTeacher = user?.role === 'guru';
  const [namaInput, setNamaInput] = useState(chatName || user?.nama || '');

  const handleSaveChatName = () => {
    const clean = namaInput.trim();
    if (!clean) {
      showToast('Nama tampilan chat tidak boleh kosong.', 'error');
      return;
    }
    setChatName(clean);
    showToast('Nama chat berhasil disimpan!', 'sukses');
  };

  const handleReset = () => {
    showDialog({
      judul: 'Reset Data Demo?',
      pesan: 'Semua data tugas tambahan dan pengumpulan akan dikembalikan ke kondisi awal. Lanjutkan?',
      labelBatal: 'Batal',
      labelOk: 'Ya, Reset',
      onOk: async () => {
        await resetDemo();
        showToast('Data demo berhasil direset!', 'sukses');
      }
    });
  };

  const handleLogout = () => {
    showDialog({
      judul: 'Keluar dari Akun?',
      pesan: 'Anda akan kembali ke halaman utama dan dapat masuk kembali sebagai Mahasiswa atau Guru.',
      labelBatal: 'Batal',
      labelOk: 'Ya, Keluar',
      onOk: () => {
        logout();
        showToast('Berhasil keluar dari akun.', 'info');
        navigate('/', { replace: true });
      }
    });
  };

  return (
    <div className="page-stack">
      {/* Kartu Profil Liquid Glass */}
      <section
        className={`glass-panel hero-glass${isTeacher ? ' teacher' : ''}`}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 6, padding: 'var(--space-xl) var(--space-lg)' }}
      >
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: 26,
            background: isTeacher
              ? 'linear-gradient(135deg, #128CAE 0%, var(--teacher) 55%, var(--teacher-dark) 100%)'
              : 'linear-gradient(135deg, #7B7ED8 0%, var(--primary) 55%, var(--primary-dark) 100%)',
            color: '#fff',
            fontSize: 26,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 6,
            boxShadow: '0 12px 24px rgba(34, 37, 82, 0.22)'
          }}
          aria-hidden="true"
        >
          {getInisial(user?.nama)}
        </div>
        <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>{user?.nama}</div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          {isTeacher ? `NIDN ${user?.nidn}` : `NPM ${user?.npm}`}
        </div>
        <span className={`role-chip ${isTeacher ? 'role-guru' : 'role-mhs'}`} style={{ marginTop: 4 }}>
          {isTeacher ? 'Guru / Dosen' : `Mahasiswa · Semester ${user?.semester || 5}`}
        </span>
      </section>

      {/* Info Detail */}
      <section className="card" style={{ padding: 'var(--space-lg)' }}>
        {[
          [isTeacher ? 'Bidang Keahlian' : 'Program Studi', isTeacher ? (user?.bidang || 'Rekayasa Perangkat Lunak') : (user?.prodi || 'Informatika')],
          [isTeacher ? 'Fakultas' : 'Semester', isTeacher ? (user?.fakultas || 'Teknologi Industri') : String(user?.semester || 5)],
          ['Institusi', 'Universitas Gunadarma']
        ].map(([label, val], idx, arr) => (
          <div
            key={label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: idx === arr.length - 1 ? 'none' : '1px solid var(--border)',
              fontSize: 'var(--text-sm)'
            }}
          >
            <span style={{ color: 'var(--text-muted)' }}>{label}</span>
            <span style={{ fontWeight: 600 }}>{val}</span>
          </div>
        ))}
      </section>

      {/* Nama Chat */}
      <section className="card" style={{ padding: 'var(--space-lg)' }}>
        <h3 className="meta-inline" style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>
          <span style={{ color: 'var(--primary)' }}><Icon name="chat" size={18} /></span>
          <span>Nama Tampilan Chat</span>
        </h3>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
          Ubah nama yang tampil di percakapan kelas untuk demo dua perangkat.
        </p>
        <input
          type="text"
          className="form-input"
          value={namaInput}
          onChange={(e) => setNamaInput(e.target.value)}
          placeholder="Nama tampilan chat"
          aria-label="Nama tampilan chat"
        />
        <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 'var(--space-sm)' }} onClick={handleSaveChatName}>
          Simpan Nama Chat
        </button>
      </section>

      {/* Reset Demo */}
      <section className="card" style={{ padding: 'var(--space-lg)' }}>
        <h3 className="meta-inline" style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>
          <span style={{ color: 'var(--primary)' }}><Icon name="refresh" size={18} /></span>
          <span>Reset Data Demo</span>
        </h3>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
          Mengembalikan daftar tugas dan pengumpulan ke kondisi awal.
        </p>
        <button type="button" className="btn btn-secondary btn-block" onClick={handleReset}>
          Reset Data Demo
        </button>
      </section>

      {/* Keluar */}
      <button type="button" className="btn btn-danger btn-block" onClick={handleLogout}>
        <Icon name="logout" size={18} />
        <span>Keluar dari Akun</span>
      </button>
    </div>
  );
}
