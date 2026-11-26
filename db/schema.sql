-- KelasKu — Skema Database PostgreSQL
-- Dapat dijalankan langsung di pgAdmin 4 (Query Tool) atau via: npm run db:init

-- 1. Tabel Users (2 jalur: mahasiswa & guru)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(40) PRIMARY KEY,
  role VARCHAR(20) NOT NULL CHECK (role IN ('mahasiswa', 'guru')),
  nama VARCHAR(120) NOT NULL,
  identifier VARCHAR(40) NOT NULL UNIQUE, -- NPM (mahasiswa) atau NIDN (guru)
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  prodi_atau_bidang VARCHAR(120) NOT NULL DEFAULT '',
  semester_atau_fakultas VARCHAR(120) NOT NULL DEFAULT '',
  assigned_class_id VARCHAR(40), -- NULL = semua kelas (mahasiswa), isi ID kelas (mis. 'imk') untuk pembatasan guru
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Pastikan kolom assigned_class_id ada jika tabel sudah dibuat sebelumnya
ALTER TABLE users ADD COLUMN IF NOT EXISTS assigned_class_id VARCHAR(40);

-- 2. Tabel Classes (Mata Kuliah)
CREATE TABLE IF NOT EXISTS classes (
  id VARCHAR(40) PRIMARY KEY,
  nama VARCHAR(160) NOT NULL,
  dosen VARCHAR(120) NOT NULL,
  mahasiswa_count INTEGER NOT NULL DEFAULT 0,
  warna VARCHAR(20) NOT NULL DEFAULT '#6264A7',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Assignments (Tugas & Deadline untuk Kalender)
CREATE TABLE IF NOT EXISTS assignments (
  id VARCHAR(40) PRIMARY KEY,
  kelas_id VARCHAR(40) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  judul VARCHAR(200) NOT NULL,
  deskripsi TEXT NOT NULL DEFAULT '',
  deadline TIMESTAMP NOT NULL,
  poin INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assignments_kelas_id ON assignments(kelas_id);
CREATE INDEX IF NOT EXISTS idx_assignments_deadline ON assignments(deadline);

-- 4. Tabel Submissions (Pengumpulan Tugas, File Asli BYTEA & Penilaian Guru)
CREATE TABLE IF NOT EXISTS submissions (
  tugas_id VARCHAR(40) PRIMARY KEY REFERENCES assignments(id) ON DELETE CASCADE,
  nama VARCHAR(120) NOT NULL,
  npm VARCHAR(20) NOT NULL,
  jawaban TEXT NOT NULL DEFAULT '',
  nama_berkas VARCHAR(255),
  file_url VARCHAR(255),
  file_mime VARCHAR(120),
  file_data BYTEA,
  waktu_kirim TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status VARCHAR(20) NOT NULL CHECK (status IN ('terkirim', 'terlambat')),
  nilai INTEGER CHECK (nilai IS NULL OR (nilai >= 0 AND nilai <= 200)),
  catatan_guru TEXT NOT NULL DEFAULT ''
);

ALTER TABLE submissions ADD COLUMN IF NOT EXISTS file_url VARCHAR(255);
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS file_mime VARCHAR(120);
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS file_data BYTEA;

-- 5. Tabel Chat Messages (Percakapan Real-Time per Kelas)
CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  kelas_id VARCHAR(40) NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  nama VARCHAR(120) NOT NULL,
  teks VARCHAR(300) NOT NULL,
  waktu TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_kelas_waktu ON chat_messages(kelas_id, waktu DESC);
