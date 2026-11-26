import React from 'react';
import { Link } from 'react-router-dom';
import { Icon, KelasKuLogo } from '../components/Icons';

// Halaman Pembuka (Welcome / Account Picker bergaya Microsoft Teams + Liquid Glass)

const savedAccounts = [
  {
    initials: 'AI',
    nama: 'Adib Ilman',
    email: 'adibilman@student.gunadarma.ac.id',
    role: 'mahasiswa',
    roleLabel: 'Mahasiswa'
  },
  {
    initials: 'SZ',
    nama: 'Syahdu Zahara',
    email: 'syahduzahara@staff.gunadarma.ac.id',
    role: 'guru',
    roleLabel: 'Dosen'
  }
];

export default function LandingPage() {
  return (
    <div className="welcome-page">
      <section className="welcome-card" aria-label="Pilih akun untuk melanjutkan">
        <div className="welcome-logo-wrap">
          <KelasKuLogo size={56} idPrefix="welcome" />
        </div>

        <h1 className="welcome-title">Selamat Datang di KelasKu</h1>
        <p className="welcome-subtitle">Pilih akun kampus untuk melanjutkan</p>

        {/* Daftar Akun Tersimpan */}
        <div className="account-list" role="list">
          {savedAccounts.map(acc => (
            <Link
              key={acc.email}
              to={`/login?role=${acc.role}&email=${encodeURIComponent(acc.email)}`}
              className="account-row"
              role="listitem"
            >
              <span className={`account-avatar ${acc.role}`} aria-hidden="true">
                {acc.initials}
              </span>
              <span className="account-meta">
                <span className="account-name-row">
                  <span className="account-name">{acc.nama}</span>
                  <span className={`account-role-tag ${acc.role}`}>{acc.roleLabel}</span>
                </span>
                <span className="account-email">{acc.email}</span>
              </span>
              <span className="account-arrow" aria-hidden="true">
                <Icon name="chevronRight" size={17} />
              </span>
            </Link>
          ))}
        </div>

        {/* Tautan Gunakan Akun Lain */}
        <Link to="/login" className="welcome-alt-link">
          <Icon name="userPlus" size={18} />
          <span>Gunakan akun lain</span>
        </Link>

        {/* Banner Bawah Lembut */}
        <div className="welcome-school-pill">
          KelasKu · Universitas Gunadarma
        </div>
      </section>
    </div>
  );
}
