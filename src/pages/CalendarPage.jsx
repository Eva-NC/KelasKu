import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import StatusBadge from '../components/StatusBadge';
import { formatJam, isDeadlineLewat, toDateKey, formatTanggalLengkap } from '../utils/format';

const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];
const NAMA_BULAN_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const HARI_MINI = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
const HARI_MINGGU_KULIAH = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum'];
const JAM_SLOTS = [15, 16, 17, 18, 19, 20, 21, 22, 23];
const CUSTOM_EVENTS_KEY = 'kelasku_calendar_events';

function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Min .. 6=Sab
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function addDays(date, n) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + n);
  return d;
}

export default function CalendarPage() {
  const { assignments, classes, getStatus, showToast } = useApp();
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMode, setViewMode] = useState('week'); // 'week' (Minggu Kuliah) | 'month'
  const [showMiniCal, setShowMiniCal] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [filterKelas, setFilterKelas] = useState('all');
  const [showNewModal, setShowNewModal] = useState(false);

  // Jadwal pribadi / acara baru (+ Baru)
  const [customEvents, setCustomEvents] = useState(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_EVENTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(todayKey);
  const [newHour, setNewHour] = useState('20:00');

  const selectedDateKey = toDateKey(selectedDate);
  const monday = useMemo(() => getMondayOfWeek(selectedDate), [selectedDate]);
  const schoolWeekDays = useMemo(() => Array.from({ length: 5 }, (_, i) => addDays(monday, i)), [monday]);

  // Gabungkan tugas (terfilter) + acara pribadi
  const filteredTasks = useMemo(() => {
    return assignments
      .filter(a => filterKelas === 'all' || a.kelasId === filterKelas)
      .map(a => ({
        ...a,
        kelas: classes.find(k => k.id === a.kelasId),
        status: getStatus(a),
        dateKey: toDateKey(new Date(a.deadline)),
        hour: new Date(a.deadline).getHours()
      }));
  }, [assignments, classes, getStatus, filterKelas]);

  const eventsByDate = useMemo(() => {
    const map = {};
    filteredTasks.forEach(t => {
      if (!map[t.dateKey]) map[t.dateKey] = [];
      map[t.dateKey].push({ type: 'task', ...t });
    });
    customEvents.forEach(ev => {
      if (!map[ev.dateKey]) map[ev.dateKey] = [];
      map[ev.dateKey].push({ type: 'custom', ...ev });
    });
    return map;
  }, [filteredTasks, customEvents]);

  // Mini & Monthly Calendar grid (Minggu..Sabtu, otomatis 5 atau 6 baris minggu)
  const miniWeeks = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth = new Date(year, month + 1, 0);
    const startDate = addDays(firstOfMonth, -firstOfMonth.getDay());
    const totalDays = firstOfMonth.getDay() + lastOfMonth.getDate();
    const weekCount = Math.ceil(totalDays / 7);
    const weeks = [];
    for (let w = 0; w < weekCount; w++) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        days.push(addDays(startDate, w * 7 + d));
      }
      weeks.push(days);
    }
    return weeks;
  }, [selectedDate]);

  const weekRangeLabel = `${schoolWeekDays[0].getDate()}–${schoolWeekDays[4].getDate()} ${NAMA_BULAN_SHORT[schoolWeekDays[4].getMonth()]} ${schoolWeekDays[4].getFullYear()}`;

  const shiftPeriod = (dir) => {
    if (viewMode === 'week') {
      setSelectedDate(prev => addDays(prev, dir * 7));
    } else {
      setSelectedDate(prev => new Date(prev.getFullYear(), prev.getMonth() + dir, 1));
    }
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) {
      showToast('Judul acara dan tanggal wajib diisi.', 'error');
      return;
    }
    const hourNum = Number(newHour.split(':')[0]) || 20;
    const item = {
      id: `ev-${Date.now()}`,
      judul: newTitle.trim(),
      dateKey: newDate,
      jam: newHour,
      hour: hourNum
    };
    const next = [...customEvents, item];
    setCustomEvents(next);
    try {
      localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setNewTitle('');
    setShowNewModal(false);
    showToast('Jadwal baru ditambahkan ke kalender!', 'sukses');
  };

  const handleDeleteCustom = (evId) => {
    const next = customEvents.filter(e => e.id !== evId);
    setCustomEvents(next);
    try {
      localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    showToast('Jadwal dihapus.', 'info');
  };

  // Posisi garis waktu sekarang (15:00..23:59)
  const nowHour = today.getHours();
  const nowMin = today.getMinutes();
  const clampedHour = Math.min(23, Math.max(15, nowHour));
  const nowTopPx = (clampedHour - 15) * 44 + (nowMin / 60) * 44;

  const selectedDayItems = eventsByDate[selectedDateKey] || [];
  const isWeekContainsSelected = (days) => days.some(d => toDateKey(d) === selectedDateKey);

  return (
    <div className="page-stack" style={{ gap: 'var(--space-md)' }}>
      {/* Toolbar Bergaya Microsoft Teams Calendar */}
      <section className="glass-panel teams-cal-bar" aria-label="Kontrol kalender">
        <div className="teams-cal-row">
          <button
            type="button"
            className="teams-cal-btn"
            onClick={() => setSelectedDate(today)}
          >
            <Icon name="calendarSm" size={14} />
            <span>Hari Ini</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button type="button" className="teams-cal-btn" style={{ padding: '0 8px' }} onClick={() => shiftPeriod(-1)} aria-label="Sebelumnya">
              <Icon name="chevronLeft" size={16} />
            </button>
            <button type="button" className="teams-cal-btn" style={{ padding: '0 8px' }} onClick={() => shiftPeriod(1)} aria-label="Berikutnya">
              <Icon name="chevronRight" size={16} />
            </button>
          </div>

          <span className="teams-cal-range">
            {viewMode === 'week' ? weekRangeLabel : `${NAMA_BULAN[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`}
          </span>

          <button
            type="button"
            className="teams-cal-btn new-btn"
            onClick={() => {
              setNewDate(selectedDateKey);
              setShowNewModal(v => !v);
            }}
          >
            <Icon name="plus" size={14} />
            <span>Baru</span>
          </button>
        </div>

        <div className="teams-cal-row">
          <button
            type="button"
            className={`teams-cal-btn${viewMode === 'week' ? ' active-filter' : ''}`}
            onClick={() => setViewMode(v => (v === 'week' ? 'month' : 'week'))}
          >
            <Icon name="calendar" size={14} />
            <span>{viewMode === 'week' ? 'Minggu Kuliah' : 'Bulanan'}</span>
          </button>

          <button
            type="button"
            className={`teams-cal-btn${filterKelas !== 'all' || showFilter ? ' active-filter' : ''}`}
            onClick={() => setShowFilter(v => !v)}
          >
            <Icon name="filter" size={14} />
            <span>{filterKelas === 'all' ? 'Filter' : 'Filter aktif'}</span>
          </button>

          <button
            type="button"
            className="teams-cal-btn"
            onClick={() => setShowMiniCal(v => !v)}
          >
            <span>{showMiniCal ? 'Sembunyikan Mini' : 'Mini Kalender'}</span>
          </button>
        </div>

        {/* Panel Filter Kelas */}
        {showFilter && (
          <div style={{ paddingTop: 6, borderTop: '1px solid var(--border)' }}>
            <select
              className="form-select"
              style={{ height: 40, fontSize: 'var(--text-sm)' }}
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              aria-label="Filter mata kuliah"
            >
              <option value="all">Semua Mata Kuliah ({classes.length})</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.nama}</option>
              ))}
            </select>
          </div>
        )}
      </section>

      {/* Form Tambah Jadwal (+ Baru) */}
      {showNewModal && (
        <form className="card" style={{ padding: 'var(--space-md)' }} onSubmit={handleAddEvent}>
          <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 10 }}>Tambah Jadwal / Pengingat</div>
          <div className="form-group" style={{ marginBottom: 10 }}>
            <input
              type="text"
              className="form-input"
              style={{ height: 42 }}
              placeholder="Judul jadwal (mis. Diskusi Kelompok IMK)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 8, marginBottom: 10 }}>
            <input type="date" className="form-input" style={{ height: 42 }} value={newDate} onChange={(e) => setNewDate(e.target.value)} />
            <input type="time" className="form-input" style={{ height: 42 }} value={newHour} onChange={(e) => setNewHour(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1, minHeight: 40 }} onClick={() => setShowNewModal(false)}>Batal</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, minHeight: 40 }}>Simpan</button>
          </div>
        </form>
      )}

      {/* Mini Kalender (otomatis tampil di mode Bulanan atau saat toggle aktif di mode Minggu Kuliah) */}
      {(showMiniCal || viewMode === 'month') && (
        <section className="glass-panel teams-mini-cal" aria-label={viewMode === 'month' ? 'Kalender bulanan' : 'Mini kalender'}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>
              {NAMA_BULAN[selectedDate.getMonth()]} {selectedDate.getFullYear()}
            </span>
            <span style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>Kalender Saya</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: 4 }}>
            {HARI_MINI.map((h, i) => (
              <span key={i} style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>{h}</span>
            ))}
          </div>

          {miniWeeks.map((week, wIdx) => (
            <div key={wIdx} className={`teams-mini-week${isWeekContainsSelected(week) ? ' active-week' : ''}`}>
              {week.map(d => {
                const key = toDateKey(d);
                const isOther = d.getMonth() !== selectedDate.getMonth();
                const isSel = key === selectedDateKey;
                const hasItems = (eventsByDate[key] || []).length > 0;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`teams-mini-day${isOther ? ' other-month' : ''}${isSel ? ' is-selected' : ''}`}
                    onClick={() => setSelectedDate(d)}
                  >
                    <span>{d.getDate()}</span>
                    {hasItems && <span className="teams-mini-dot" />}
                  </button>
                );
              })}
            </div>
          ))}
        </section>
      )}

      {/* Tampilan Minggu Kuliah (5 Hari + Timeline Jam seperti screenshot Teams) */}
      {viewMode === 'week' && (
        <section className="teams-week-card" aria-label="Jadwal minggu kuliah">
          <div className="teams-week-header">
            <div />
            {schoolWeekDays.map((d, idx) => {
              const key = toDateKey(d);
              const isActive = key === selectedDateKey;
              return (
                <button
                  key={key}
                  type="button"
                  className={`teams-day-col-head${isActive ? ' is-active' : ''}`}
                  onClick={() => setSelectedDate(d)}
                >
                  <div className="teams-day-num">{d.getDate()}</div>
                  <div className="teams-day-name">{HARI_MINGGU_KULIAH[idx]}</div>
                </button>
              );
            })}
          </div>

          <div className="teams-timeline">
            {/* Garis indikator waktu saat ini (tampil hanya di minggu yang memuat hari ini) */}
            {schoolWeekDays.some(d => toDateKey(d) === todayKey) && (
              <div className="teams-now-line" style={{ top: `${nowTopPx}px` }} aria-hidden="true">
                <span className="teams-now-dot" />
              </div>
            )}

            {JAM_SLOTS.map(hour => (
              <div key={hour} className="teams-hour-row">
                <div className="teams-hour-label">{hour}</div>
                {schoolWeekDays.map(d => {
                  const key = toDateKey(d);
                  const slotItems = (eventsByDate[key] || []).filter(item => {
                    const h = item.hour < 15 ? 15 : Math.min(23, item.hour);
                    return h === hour;
                  });
                  return (
                    <div key={`${key}-${hour}`} className="teams-hour-cell">
                      {slotItems.map(item =>
                        item.type === 'task' ? (
                          <Link
                            key={item.id}
                            to={`/kelas/${item.kelasId}/tugas/${item.id}`}
                            className="teams-event-block"
                            style={{ background: item.kelas?.warna || 'var(--primary)' }}
                            title={item.judul}
                          >
                            {item.judul}
                          </Link>
                        ) : (
                          <div
                            key={item.id}
                            className="teams-event-block"
                            style={{ background: 'var(--primary)' }}
                            title={item.judul}
                          >
                            {item.judul}
                          </div>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Agenda Rinci Tanggal Terpilih */}
      <section aria-label="Agenda tanggal terpilih">
        <div className="section-head">
          <h3 className="section-title">{formatTanggalLengkap(selectedDateKey)}</h3>
          <span className="role-chip role-mhs">{selectedDayItems.length} agenda</span>
        </div>

        {selectedDayItems.length === 0 ? (
          <div className="glass-panel" style={{ padding: 'var(--space-md)', borderRadius: 'var(--radius-lg)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            Tidak ada tenggat tugas atau jadwal pada tanggal ini.
          </div>
        ) : (
          <div className="list-col">
            {selectedDayItems.map(item =>
              item.type === 'task' ? (
                <Link key={item.id} to={`/kelas/${item.kelasId}/tugas/${item.id}`} className="card card-clickable clean-task-card">
                  <div className="clean-task-accent" style={{ background: item.kelas?.warna || 'var(--primary)' }} />
                  <div className="clean-task-body">
                    <div className="clean-task-head">
                      <span className="clean-task-course">{item.kelas?.nama || item.kelasId}</span>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="clean-task-title">{item.judul}</div>
                    <div className={`clean-task-foot${isDeadlineLewat(item.deadline) && item.status === 'belum' ? ' lewat' : ''}`}>
                      <span className="meta-inline"><Icon name="clock" size={14} /> Batas {formatJam(item.deadline)}</span>
                      <span className="meta-inline"><Icon name="award" size={14} /> {item.poin} poin</span>
                    </div>
                  </div>
                </Link>
              ) : (
                <div key={item.id} className="card clean-task-card">
                  <div className="clean-task-accent" style={{ background: 'var(--primary)' }} />
                  <div className="clean-task-body">
                    <div className="clean-task-head">
                      <span className="clean-task-course">Jadwal Pribadi</span>
                      <button type="button" style={{ fontSize: 12, color: 'var(--danger)', fontWeight: 600 }} onClick={() => handleDeleteCustom(item.id)}>
                        Hapus
                      </button>
                    </div>
                    <div className="clean-task-title">{item.judul}</div>
                    <div className="clean-task-foot">
                      <span className="meta-inline"><Icon name="clock" size={14} /> Pukul {item.jam}</span>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
}
