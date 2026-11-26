// db/init.js — Migrasi skema & seed data awal menggunakan koneksi direct (DATABASE_URL_UNPOOLED)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { createDirectPool } = require('./pool');

const INITIAL_CHAT = [
  ['pweb', 'Dr. Sinta Wijaya', 'Selamat datang di Pemrograman WEB! Silakan kumpulkan tugas Landing Page sebelum batas waktu.'],
  ['pweb', 'Budi Santoso', 'Halo teman-teman, ada yang sudah mulai bagian REST API?'],
  ['skk', 'Dr. Hendro Prasetyo', 'Pastikan laporan analisis AES menyertakan diagram blok enkripsinya.'],
  ['ka', 'Dr. Bayu Nugroho', 'Selamat datang di Kecerdasan Artificial! Dataset Iris bisa diunduh langsung dari scikit-learn.'],
  ['grafkom', 'Ir. Dimas Prakoso', 'Untuk tugas transformasi 2D, pastikan sumbu koordinat ditampilkan jelas.'],
  ['sbd1', 'Dr. Rina Kusuma', 'Halo semua! Pastikan kardinalitas ER Diagram sudah dicek ulang sebelum dikumpulkan.'],
  ['imk', 'Syahdu Zahara', 'Selamat datang di kelas IMK! Jangan lupa kerjakan Analisis UX sebelum batas waktu ya.'],
  ['imk', 'Dani Rahmat', 'Bu Syahdu, boleh pakai Figma untuk wireframe KelasKu?'],
  ['imk', 'Syahdu Zahara', 'Boleh sekali, pastikan alur navigasi dan prinsip HCI-nya dijelaskan juga.'],
  ['paa', 'Prof. Wahyu Santoso', 'Jangan lupa sertakan tabel perbandingan waktu eksekusi pada tugas analisis Big-O.'],
  ['jarkom', 'Dr. Agus Susanto', 'Selamat datang di Jaringan Komputer! Pastikan Cisco Packet Tracer sudah terpasang.']
];

function makeSamplePdf(title, body) {
  return Buffer.from(
    `%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>endobj\n4 0 obj<< /Length ${68 + title.length + body.length} >>stream\nBT /F1 18 Tf 50 720 Td (${title}) Tj 0 -30 Td /F1 12 Tf (${body}) Tj ET\nendstream endobj\n5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj\nxref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000241 00000 n \n0000000420 00000 n \ntrailer<< /Size 6 /Root 1 0 R >>\nstartxref\n490\n%%EOF\n`
  );
}

async function initDatabase({ cleanClasses = false, existingPool = null } = {}) {
  const db = existingPool || createDirectPool();
  const shouldClose = !existingPool;

  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');

    console.log('[db:init] Menjalankan schema.sql...');
    await db.query(schemaSql);

    if (cleanClasses) {
      console.log('[db:init] Membersihkan daftar kelas/tugas lama...');
      await db.query('TRUNCATE TABLE submissions, chat_messages, assignments, classes RESTART IDENTITY CASCADE');
    }

    console.log('[db:init] Menjalankan seed.sql...');
    await db.query(seedSql);

    const mhsHash = await bcrypt.hash('adibganteng123', 10);
    const guruHash = await bcrypt.hash('syahdu123', 10);

    await db.query(
      `INSERT INTO users (id, role, nama, identifier, email, password_hash, prodi_atau_bidang, semester_atau_fakultas, assigned_class_id)
       VALUES
         ('mhs-1', 'mahasiswa', 'Adib Ilman', '12345678', 'adibilman@student.gunadarma.ac.id', $1, 'Informatika', '5', NULL),
         ('guru-1', 'guru', 'Syahdu Zahara', '00112233', 'syahduzahara@staff.gunadarma.ac.id', $2, 'Interaksi Manusia & Komputer', 'Teknologi Industri', 'imk')
       ON CONFLICT (id) DO UPDATE SET
         nama = EXCLUDED.nama,
         identifier = EXCLUDED.identifier,
         email = EXCLUDED.email,
         password_hash = EXCLUDED.password_hash,
         prodi_atau_bidang = EXCLUDED.prodi_atau_bidang,
         semester_atau_fakultas = EXCLUDED.semester_atau_fakultas,
         assigned_class_id = EXCLUDED.assigned_class_id`,
      [mhsHash, guruHash]
    );

    const { rows } = await db.query('SELECT COUNT(*)::int AS total FROM chat_messages');
    if (rows[0].total === 0) {
      console.log('[db:init] Menambahkan pesan chat awal...');
      for (const [kelasId, nama, teks] of INITIAL_CHAT) {
        await db.query(
          'INSERT INTO chat_messages (kelas_id, nama, teks) VALUES ($1, $2, $3)',
          [kelasId, nama, teks]
        );
      }
    }

    // Simpan berkas sampel PDF langsung di kolom BYTEA PostgreSQL agar permanen di Neon Cloud
    const sampleFiles = [
      {
        tugasId: 'imk-1',
        orig: 'AnalisisUX_Adib.pdf',
        pdf: makeSamplePdf('KelasKu - Analisis UX E-Commerce', 'Mahasiswa: Adib Ilman (12345678) - Evaluasi 10 Heuristic Nielsen.')
      },
      {
        tugasId: 'pweb-1',
        orig: 'LandingPage_Adib.pdf',
        pdf: makeSamplePdf('KelasKu - Laporan Landing Page Responsif', 'Mahasiswa: Adib Ilman (12345678) - HTML5 Semantik & CSS Grid.')
      }
    ];

    for (const sf of sampleFiles) {
      await db.query(
        `UPDATE submissions
         SET nama_berkas = $1, file_url = $2, file_mime = 'application/pdf', file_data = $3
         WHERE tugas_id = $4 AND file_data IS NULL`,
        [sf.orig, `/api/submissions/${encodeURIComponent(sf.tugasId)}/file`, sf.pdf, sf.tugasId]
      );
    }

    console.log('[db:init] Database Neon PostgreSQL KelasKu siap digunakan!');
  } finally {
    if (shouldClose) await db.end();
  }
}

if (require.main === module) {
  const clean = process.argv.includes('--clean');
  initDatabase({ cleanClasses: clean }).catch((err) => {
    console.error('[db:init] Gagal inisialisasi database:', err.message);
    process.exit(1);
  });
}

module.exports = { initDatabase };
