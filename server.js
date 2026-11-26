// KelasKu — Backend Node.js (Express REST API + Multer Memory + Socket.IO + Neon PostgreSQL)
require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { pool, checkConnection } = require('./db/pool');
const { initDatabase } = require('./db/init');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.json());

// === Konfigurasi Upload Berkas Sungguhan ke PostgreSQL (BYTEA) ===
const ALLOWED_EXT = new Set(['.pdf', '.docx', '.zip']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // maks 4 MB (aman untuk batas body Vercel Serverless 4.5 MB)
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return cb(new Error('Tipe berkas tidak diizinkan. Hanya .pdf, .docx, .zip.'));
    }
    return cb(null, true);
  }
});

// Kolom submissions tanpa file_data (egress optimization untuk Neon)
const SUB_COLUMNS = 'tugas_id, nama, npm, jawaban, nama_berkas, file_url, waktu_kirim, status, nilai, catatan_guru';

function mapClass(row) {
  return {
    id: row.id,
    nama: row.nama,
    dosen: row.dosen,
    mahasiswa: row.mahasiswa_count,
    warna: row.warna
  };
}

function mapAssignment(row) {
  const dt = row.deadline instanceof Date ? row.deadline : new Date(row.deadline);
  const pad = (n) => String(n).padStart(2, '0');
  const localIso = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
  return {
    id: row.id,
    kelasId: row.kelas_id,
    judul: row.judul,
    deskripsi: row.deskripsi,
    deadline: localIso,
    poin: row.poin
  };
}

function mapSubmission(row) {
  return {
    nama: row.nama,
    npm: row.npm,
    jawaban: row.jawaban,
    namaBerkas: row.nama_berkas,
    fileUrl: row.file_url || null,
    waktuKirim: row.waktu_kirim instanceof Date ? row.waktu_kirim.toISOString() : row.waktu_kirim,
    status: row.status,
    nilai: row.nilai,
    catatanGuru: row.catatan_guru || ''
  };
}

function mapUser(row) {
  if (row.role === 'guru') {
    return {
      id: row.id,
      role: 'guru',
      nama: row.nama,
      nidn: row.identifier,
      email: row.email,
      bidang: row.prodi_atau_bidang,
      fakultas: row.semester_atau_fakultas,
      assignedClassId: row.assigned_class_id || 'imk'
    };
  }
  return {
    id: row.id,
    role: 'mahasiswa',
    nama: row.nama,
    npm: row.identifier,
    email: row.email,
    prodi: row.prodi_atau_bidang,
    semester: Number(row.semester_atau_fakultas) || 5,
    assignedClassId: null
  };
}

// === REST API (Neon PostgreSQL) ===

app.get('/api/health', async (_req, res) => {
  const connected = await checkConnection();
  res.status(connected ? 200 : 503).json({
    ok: connected,
    database: connected ? 'postgresql-connected' : 'postgresql-disconnected',
    provider: process.env.DATABASE_URL?.includes('neon.tech') ? 'neon' : 'local-postgres'
  });
});

// Login 2 jalur (Mahasiswa & Guru/Dosen)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { role, identifier, password } = req.body || {};

    if (!role || !['mahasiswa', 'guru'].includes(role)) {
      return res.status(400).json({ message: 'Pilih jalur masuk Mahasiswa atau Guru terlebih dahulu.' });
    }

    const cleanId = String(identifier || '').trim();
    const cleanPass = String(password || '').trim();

    if (!cleanId) {
      return res.status(400).json({ message: 'Email kampus wajib diisi.' });
    }

    if (cleanPass.length < 4) {
      return res.status(400).json({ message: 'Kata sandi minimal 4 karakter.' });
    }

    const { rows } = await pool.query(
      `SELECT id, role, nama, identifier, email, password_hash, prodi_atau_bidang, semester_atau_fakultas, assigned_class_id
       FROM users
       WHERE role = $1 AND (LOWER(email) = LOWER($2) OR identifier = $2)
       LIMIT 1`,
      [role, cleanId]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        message: role === 'mahasiswa'
          ? 'Email mahasiswa tidak ditemukan. Gunakan adibilman@student.gunadarma.ac.id.'
          : 'Email guru tidak ditemukan. Gunakan syahduzahara@staff.gunadarma.ac.id.'
      });
    }

    const userRow = rows[0];
    const passValid = await bcrypt.compare(cleanPass, userRow.password_hash);
    if (!passValid) {
      return res.status(401).json({ message: 'Kata sandi salah. Silakan coba lagi.' });
    }

    return res.json({ ok: true, user: mapUser(userRow) });
  } catch (err) {
    console.error('[API] /api/auth/login error:', err.message);
    return res.status(500).json({ message: 'Gagal terhubung ke database PostgreSQL.' });
  }
});

// Ambil semua data awal (tanpa kolom BYTEA file_data agar ringan)
app.get('/api/bootstrap', async (_req, res) => {
  try {
    const [clsRes, asgRes, subRes] = await Promise.all([
      pool.query('SELECT id, nama, dosen, mahasiswa_count, warna FROM classes ORDER BY created_at ASC, id ASC'),
      pool.query('SELECT id, kelas_id, judul, deskripsi, deadline, poin FROM assignments ORDER BY deadline ASC'),
      pool.query(`SELECT ${SUB_COLUMNS} FROM submissions`)
    ]);

    const submissionsMap = {};
    subRes.rows.forEach(row => {
      submissionsMap[row.tugas_id] = mapSubmission(row);
    });

    res.json({
      classes: clsRes.rows.map(mapClass),
      assignments: asgRes.rows.map(mapAssignment),
      submissions: submissionsMap
    });
  } catch (err) {
    console.error('[API] /api/bootstrap error:', err.message);
    res.status(500).json({ message: 'Gagal memuat data dari PostgreSQL.' });
  }
});

// Buat tugas baru (Guru/Dosen) + broadcast real-time
app.post('/api/assignments', async (req, res) => {
  try {
    const { kelasId, judul, deskripsi, deadline, poin } = req.body || {};
    if (!kelasId || !judul || !judul.trim() || !deadline) {
      return res.status(400).json({ message: 'Kelas, judul tugas, dan batas waktu wajib diisi.' });
    }

    const newId = `t-${Date.now().toString(36)}`;
    const { rows } = await pool.query(
      `INSERT INTO assignments (id, kelas_id, judul, deskripsi, deadline, poin)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, kelas_id, judul, deskripsi, deadline, poin`,
      [
        newId,
        kelasId,
        judul.trim(),
        (deskripsi || 'Kerjakan tugas sesuai instruksi yang dijelaskan di kelas.').trim(),
        deadline,
        Number(poin) || 100
      ]
    );

    const created = mapAssignment(rows[0]);
    io.emit('assignment:created', created);
    res.status(201).json(created);
  } catch (err) {
    console.error('[API] POST /api/assignments error:', err.message);
    res.status(500).json({ message: 'Gagal menyimpan tugas baru ke PostgreSQL.' });
  }
});

// Simpan pengumpulan tugas + berkas asli ke PostgreSQL BYTEA + broadcast real-time ke Guru
app.post('/api/submissions/:tugasId', (req, res) => {
  upload.single('berkas')(req, res, async (uploadErr) => {
    if (uploadErr) {
      const msg = uploadErr.code === 'LIMIT_FILE_SIZE'
        ? 'Ukuran berkas maksimal 5 MB.'
        : uploadErr.message || 'Gagal mengunggah berkas.';
      return res.status(400).json({ message: msg });
    }

    try {
      const { tugasId } = req.params;
      const { nama, npm, jawaban, namaBerkas, waktuKirim, status } = req.body || {};

      if (!nama || !String(nama).trim() || !npm || !/^\d{8}$/.test(String(npm).trim())) {
        return res.status(400).json({ message: 'Nama lengkap dan NPM (8 digit) wajib diisi.' });
      }

      const uploadedFile = req.file;
      const finalFileName = uploadedFile ? uploadedFile.originalname : (namaBerkas || null);
      const finalFileUrl = uploadedFile ? `/api/submissions/${encodeURIComponent(tugasId)}/file` : null;
      const finalFileMime = uploadedFile ? (uploadedFile.mimetype || 'application/octet-stream') : null;
      const finalFileData = uploadedFile ? uploadedFile.buffer : null;

      const { rows } = await pool.query(
        `INSERT INTO submissions (tugas_id, nama, npm, jawaban, nama_berkas, file_url, file_mime, file_data, waktu_kirim, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (tugas_id) DO UPDATE SET
           nama = EXCLUDED.nama,
           npm = EXCLUDED.npm,
           jawaban = EXCLUDED.jawaban,
           nama_berkas = COALESCE(EXCLUDED.nama_berkas, submissions.nama_berkas),
           file_url = COALESCE(EXCLUDED.file_url, submissions.file_url),
           file_mime = COALESCE(EXCLUDED.file_mime, submissions.file_mime),
           file_data = COALESCE(EXCLUDED.file_data, submissions.file_data),
           waktu_kirim = EXCLUDED.waktu_kirim,
           status = EXCLUDED.status
         RETURNING ${SUB_COLUMNS}`,
        [
          tugasId,
          String(nama).trim(),
          String(npm).trim(),
          String(jawaban || '').trim(),
          finalFileName,
          finalFileUrl,
          finalFileMime,
          finalFileData,
          waktuKirim || new Date().toISOString(),
          status || 'terkirim'
        ]
      );

      const saved = mapSubmission(rows[0]);
      io.emit('submission:updated', { tugasId, submission: saved });
      return res.json(saved);
    } catch (err) {
      console.error('[API] POST /api/submissions error:', err.message);
      return res.status(500).json({ message: 'Gagal menyimpan pengumpulan tugas ke PostgreSQL.' });
    }
  });
});

// Layani berkas asli langsung dari PostgreSQL BYTEA (aman & permanen saat deploy ke Render/Neon)
app.get('/api/submissions/:tugasId/file', async (req, res) => {
  try {
    const { tugasId } = req.params;
    const { rows } = await pool.query(
      'SELECT nama_berkas, file_mime, file_data FROM submissions WHERE tugas_id = $1 LIMIT 1',
      [tugasId]
    );
    if (rows.length === 0 || !rows[0].file_data) {
      return res.status(404).json({ message: 'Berkas tidak ditemukan di database.' });
    }

    const fileName = path.basename(String(req.query.name || rows[0].nama_berkas || 'berkas'));
    const mime = rows[0].file_mime || 'application/octet-stream';
    res.setHeader('Content-Type', mime);
    if (req.query.download === '1') {
      res.setHeader('Content-Disposition', `attachment; filename="${fileName.replace(/"/g, '')}"`);
    } else {
      res.setHeader('Content-Disposition', `inline; filename="${fileName.replace(/"/g, '')}"`);
    }
    return res.send(rows[0].file_data);
  } catch (err) {
    console.error('[API] GET /api/submissions/:tugasId/file error:', err.message);
    return res.status(500).json({ message: 'Gagal mengunduh berkas.' });
  }
});

// Beri nilai & catatan oleh Guru/Dosen + broadcast real-time ke Mahasiswa
app.patch('/api/submissions/:tugasId/grade', async (req, res) => {
  try {
    const { tugasId } = req.params;
    const { nilai, catatanGuru } = req.body || {};

    const numNilai = Number(nilai);
    if (Number.isNaN(numNilai) || numNilai < 0 || numNilai > 200) {
      return res.status(400).json({ message: 'Nilai harus berupa angka yang valid (0-200).' });
    }

    const { rows } = await pool.query(
      `UPDATE submissions
       SET nilai = $1, catatan_guru = $2
       WHERE tugas_id = $3
       RETURNING ${SUB_COLUMNS}`,
      [numNilai, String(catatanGuru || '').trim(), tugasId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Pengumpulan tugas tidak ditemukan.' });
    }

    const updated = mapSubmission(rows[0]);
    io.emit('submission:updated', { tugasId, submission: updated });
    res.json(updated);
  } catch (err) {
    console.error('[API] PATCH /api/submissions/grade error:', err.message);
    res.status(500).json({ message: 'Gagal menyimpan nilai ke PostgreSQL.' });
  }
});

// Reset data demo
app.post('/api/reset', async (_req, res) => {
  try {
    await initDatabase({ cleanClasses: true });

    const [clsRes, asgRes, subRes] = await Promise.all([
      pool.query('SELECT id, nama, dosen, mahasiswa_count, warna FROM classes ORDER BY created_at ASC, id ASC'),
      pool.query('SELECT id, kelas_id, judul, deskripsi, deadline, poin FROM assignments ORDER BY deadline ASC'),
      pool.query(`SELECT ${SUB_COLUMNS} FROM submissions`)
    ]);

    const submissionsMap = {};
    subRes.rows.forEach(row => {
      submissionsMap[row.tugas_id] = mapSubmission(row);
    });

    res.json({
      ok: true,
      classes: clsRes.rows.map(mapClass),
      assignments: asgRes.rows.map(mapAssignment),
      submissions: submissionsMap
    });
  } catch (err) {
    console.error('[API] POST /api/reset error:', err.message);
    res.status(500).json({ message: 'Gagal mereset data PostgreSQL.' });
  }
});

// === REST API Chat (mendukung Vercel Serverless + sinkronisasi real-time) ===
app.get('/api/chat/:kelasId', async (req, res) => {
  try {
    const { kelasId } = req.params;
    const { rows } = await pool.query(
      `SELECT id, kelas_id, nama, teks, waktu
       FROM (
         SELECT id, kelas_id, nama, teks, waktu
         FROM chat_messages
         WHERE kelas_id = $1
         ORDER BY waktu DESC, id DESC
         LIMIT 50
       ) recent
       ORDER BY waktu ASC, id ASC`,
      [kelasId]
    );
    res.json(rows.map(r => ({
      id: `msg-${r.id}`,
      kelasId: r.kelas_id,
      nama: r.nama,
      teks: r.teks,
      waktu: r.waktu instanceof Date ? r.waktu.toISOString() : r.waktu
    })));
  } catch (err) {
    console.error('[API] GET /api/chat error:', err.message);
    res.status(500).json({ message: 'Gagal memuat percakapan.' });
  }
});

app.post('/api/chat/:kelasId', async (req, res) => {
  try {
    const { kelasId } = req.params;
    const { nama, teks } = req.body || {};
    if (!teks || !String(teks).trim() || String(teks).length > 300) {
      return res.status(400).json({ message: 'Pesan tidak boleh kosong dan maksimal 300 karakter.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO chat_messages (kelas_id, nama, teks)
       VALUES ($1, $2, $3)
       RETURNING id, kelas_id, nama, teks, waktu`,
      [kelasId, String(nama || 'Pengguna').trim(), String(teks).trim()]
    );
    const r = rows[0];
    const message = {
      id: `msg-${r.id}`,
      kelasId: r.kelas_id,
      nama: r.nama,
      teks: r.teks,
      waktu: r.waktu instanceof Date ? r.waktu.toISOString() : r.waktu
    };
    io.to(kelasId).emit('chat:message', message);
    return res.status(201).json(message);
  } catch (err) {
    console.error('[API] POST /api/chat error:', err.message);
    return res.status(500).json({ message: 'Gagal mengirim pesan.' });
  }
});

// === Chat Real-Time (Socket.IO + Persistensi PostgreSQL) ===
io.on('connection', (socket) => {
  socket.on('join', async ({ kelasId, nama }) => {
    if (!kelasId) return;
    socket.join(kelasId);
    socket.kelasId = kelasId;
    socket.nama = nama;

    try {
      const { rows } = await pool.query(
        `SELECT id, kelas_id, nama, teks, waktu
         FROM (
           SELECT id, kelas_id, nama, teks, waktu
           FROM chat_messages
           WHERE kelas_id = $1
           ORDER BY waktu DESC, id DESC
           LIMIT 50
         ) recent
         ORDER BY waktu ASC, id ASC`,
        [kelasId]
      );
      socket.emit('chat:history', rows.map(r => ({
        id: `msg-${r.id}`,
        kelasId: r.kelas_id,
        nama: r.nama,
        teks: r.teks,
        waktu: r.waktu instanceof Date ? r.waktu.toISOString() : r.waktu
      })));
    } catch (err) {
      console.error('[Socket] Error memuat chat history:', err.message);
      socket.emit('chat:history', []);
    }
  });

  socket.on('chat:send', async ({ kelasId, nama, teks }) => {
    if (!kelasId || !teks || !teks.trim() || teks.length > 300) return;

    try {
      const { rows } = await pool.query(
        `INSERT INTO chat_messages (kelas_id, nama, teks)
         VALUES ($1, $2, $3)
         RETURNING id, kelas_id, nama, teks, waktu`,
        [kelasId, nama || 'Pengguna', teks.trim()]
      );
      const r = rows[0];
      io.to(kelasId).emit('chat:message', {
        id: `msg-${r.id}`,
        kelasId: r.kelas_id,
        nama: r.nama,
        teks: r.teks,
        waktu: r.waktu instanceof Date ? r.waktu.toISOString() : r.waktu
      });
    } catch (err) {
      console.error('[Socket] Error menyimpan pesan chat:', err.message);
    }
  });

  socket.on('chat:typing', ({ kelasId, nama }) => {
    if (!kelasId) return;
    socket.to(kelasId).emit('chat:typing', { nama });
  });
});

// === Serve Frontend React (dist/) ===
const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir, {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('index.html')) {
      res.setHeader('Cache-Control', 'no-store');
    }
  }
}));

app.get('*', (_req, res) => {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    return res.status(503).send('Frontend belum dibuild. Jalankan "npm run build" terlebih dahulu.');
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.sendFile(indexPath);
});

const PORT = process.env.PORT || 3000;

// Hanya jalankan server.listen saat dieksekusi langsung (bukan saat di-import oleh Vercel Serverless)
if (require.main === module) {
  server.listen(PORT, async () => {
    console.log(`KelasKu server (Node.js + React + Neon PostgreSQL) berjalan di http://localhost:${PORT}`);
    const ok = await checkConnection();
    if (ok) {
      try {
        const checkTbl = await pool.query("SELECT to_regclass('public.users') AS tbl");
        if (!checkTbl.rows[0]?.tbl) {
          console.log('[PostgreSQL] Tabel belum ada — menjalankan auto-init database...');
          await initDatabase();
        }
        const provider = process.env.DATABASE_URL?.includes('neon.tech') ? 'Neon Cloud' : (process.env.PGDATABASE || 'kelasku');
        console.log('[PostgreSQL] Tersambung ke:', provider);
      } catch (err) {
        console.error('[PostgreSQL] Auto-init error:', err.message);
      }
    }
  });
}

module.exports = app;
