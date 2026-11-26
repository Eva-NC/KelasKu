import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { getInisial, formatTanggal, isDeadlineLewat } from '../utils/format';

export default function ClassListPage() {
  const { user, classes, assignments, getStatus } = useApp();
  const [query, setQuery] = useState('');

  const semuaBelum = useMemo(() => {
    return assignments
      .filter(a => getStatus(a) === 'belum')
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  }, [assignments, getStatus]);

  const mendatang = semuaBelum.find(a => !isDeadlineLewat(a.deadline)) || semuaBelum[0] || null;
  const kelasMendatang = mendatang ? classes.find(k => k.id === mendatang.kelasId) : null;

  const filteredClasses = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return classes;
    return classes.filter(k => k.nama.toLowerCase().includes(q) || k.dosen.toLowerCase().includes(q));
  }, [classes, query]);

  return (
    <div className="page-stack">
      {/* Hero Liquid Glass */}
      <section className="glass-panel hero-glass" aria-label="Ringkasan mahasiswa">
        <div className="sapaan-nama">Halo, {user?.nama || 'Adib Ilman'}</div>
        <div className="sapaan-info">
          Semester {user?.semester || 5} · {user?.prodi || 'Informatika'}
        </div>

        <div className="hero-stats">
          <div style={{ minWidth: 0 }}>
            <div className="hero-next-label">
              <Icon name="clock" size={14} />
              <span>{semuaBelum.length} tugas belum dikumpulkan</span>
            </div>
            {mendatang ? (
              <>
                <div className="hero-next-title">{mendatang.judul}</div>
                <div className="hero-next-date">
                  {kelasMendatang ? `${kelasMendatang.nama} · ` : ''}
                  {formatTanggal(mendatang.deadline)}
                </div>
              </>
            ) : (
              <div className="hero-next-title">Semua tugas sudah terkumpul</div>
            )}
          </div>
          <Link to="/kalender" className="hero-cal-btn" aria-label="Buka Kalender">
            <Icon name="calendarSm" size={15} />
            <span>Kalender</span>
          </Link>
        </div>
      </section>

      {/* Pencarian */}
      <div className="search-box">
        <span className="search-icon" aria-hidden="true">
          <Icon name="search" size={18} />
        </span>
        <input
          type="search"
          className="search-input"
          placeholder="Cari kelas atau dosen..."
          aria-label="Cari kelas"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Daftar Kelas */}
      <section aria-label="Daftar kelas">
        <div className="section-head">
          <h2 className="section-title">Kelas Anda</h2>
          <span className="section-count">{filteredClasses.length} mata kuliah</span>
        </div>

        {filteredClasses.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><Icon name="search" size={24} /></span>
            <p>Kelas tidak ditemukan. Coba kata kunci lain.</p>
          </div>
        ) : (
          <div className="list-col" role="list">
            {filteredClasses.map(k => (
              <Link
                key={k.id}
                to={`/kelas/${k.id}`}
                className="card card-clickable"
                aria-label={k.nama}
              >
                <div className="kelas-card-inner">
                  <div className="kelas-tile" style={{ background: k.warna }} aria-hidden="true">
                    {getInisial(k.nama)}
                  </div>
                  <div className="kelas-info">
                    <div className="kelas-nama">{k.nama}</div>
                    <div className="kelas-dosen">{k.dosen}</div>
                  </div>
                  <div className="kelas-right">
                    <Icon name="chevronRight" size={18} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
