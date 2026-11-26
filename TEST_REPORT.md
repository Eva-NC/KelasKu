# TEST_REPORT.md — Laporan Pengujian Akhir KelasKu

Tanggal uji: 26 November 2026  
Stack: React (Vite) + Node.js (Express + Multer + Socket.IO) + PostgreSQL

## Tabel Hasil Uji End-to-End (15/15 Lulus)

| No | Skenario Pengujian | Hasil Diharapkan | Hasil Sebenarnya | Status |
|---|---|---|---|---|
| T1 | Frontend React `dist/` + header `Cache-Control: no-store` | `HTTP 200`, `index.html` tidak di-cache | `HTTP 200`, `no-store` | LULUS |
| T2 | Koneksi PostgreSQL (`GET /api/health`) | Tersambung ke DB `kelasku` | `postgresql-connected` | LULUS |
| T3 | Login Mahasiswa (`adibilman@student.gunadarma.ac.id`) | Masuk sebagai `Adib Ilman`, akses semua kelas | `HTTP 200`, `assignedClassId: null` | LULUS |
| T4 | Login Dosen (`syahduzahara@staff.gunadarma.ac.id`) | Masuk sebagai `Syahdu Zahara`, terkunci ke `imk` | `HTTP 200`, `assignedClassId: imk` | LULUS |
| T5 | Keamanan login (kata sandi salah & lintas role) | Ditolak dengan `HTTP 401` | `HTTP 401` & `HTTP 401` | LULUS |
| T6 | Data awal `GET /api/bootstrap` | 8 mata kuliah & minimal 3 tugas/kelas | 8 kelas, min 3 tugas/kelas | LULUS |
| T7 | Unduh berkas sampel `imk-1` (`AnalisisUX_Adib.pdf`) | Header `Content-Disposition: attachment` | `HTTP 200`, attachment terunduh | LULUS |
| T8 | Dosen buat tugas IMK + sync real-time ke Mahasiswa | Event `assignment:created` diterima langsung | Tugas tersimpan & diterima real-time | LULUS |
| T9 | Mahasiswa upload `.docx` fisik + sync real-time ke Dosen | File tersimpan di `uploads/` & event `submission:updated` diterima | `Tugas_IMK_Adib.docx` tersimpan & diterima real-time | LULUS |
| T10 | Dosen unduh berkas `.docx` asli mahasiswa | Byte file 100% identik + header attachment | 37/37 byte identik | LULUS |
| T11 | Error Prevention: file `.exe` & NPM bukan 8 digit | Ditolak dengan `HTTP 400` | `HTTP 400` & `HTTP 400` | LULUS |
| T12 | Keamanan path traversal di `/api/files/..%2Fserver.js` | Ditolak `HTTP 404` | `HTTP 404` | LULUS |
| T13 | Penilaian Dosen + sync real-time ke Mahasiswa | Nilai tersimpan di DB & diterima real-time | `nilai=96` diterima langsung | LULUS |
| T14 | Chat real-time 2 arah di IMK + persistensi PostgreSQL | Pesan muncul di kedua pihak & masuk `chat_messages` | 2/2 pesan tersimpan permanen | LULUS |
| T15 | Isolasi room chat antar kelas (`imk` vs `pweb`) | Pesan kelas IMK tidak bocor ke PWEB | Terisolasi bersih | LULUS |

## Audit UI & UX yang Diperiksa dan Disempurnakan

| No | Area | Temuan | Perbaikan |
|---|---|---|---|
| U1 | Detail Tugas (Dosen) | Input nilai/catatan tidak sinkron otomatis saat kiriman masuk real-time atau pindah tugas | Tambah `useEffect` sinkronisasi + proteksi rute khusus `imk` di `AssignmentDetailPage.jsx` |
| U2 | Form Pengumpulan | Kolom kosong belum memiliki placeholder, reset file input saat klik Hapus, dan validasi Kirim Ulang jika file lama sudah ada | Tambah placeholder Nama/NPM, `fileInputRef` reset, cek `existing.fileUrl`, dan blokir akses form untuk role Guru di `SubmitFormPage.jsx` |
| U3 | Kalender | Mode Bulanan kosong saat Mini Kalender disembunyikan; bulan 6 minggu bisa terpotong; garis waktu sekarang muncul di minggu lain | Tampilkan grid kalender di mode Bulanan, hitung 5–6 baris minggu dinamis, tampilkan garis waktu hanya di minggu ini di `CalendarPage.jsx` |
| U4 | Percakapan | Cleanup timer status koneksi & tombol "Pesan baru" saat user menggulir ke atas | Tambah `statusTimerRef` cleanup dan tombol pill "Pesan baru" di `ChatTab.jsx` |
| U5 | Sesi 2 Peran & POV Chat | `localStorage` terbagi antar tab sehingga POV Dosen/Mahasiswa dapat bentrok | Pindahkan auth & nama chat ke `sessionStorage` per tab + reset saat login/logout di `AppContext.jsx` |
| U6 | Ikon & Emoticon | Pemeriksaan seluruh `src/`, `db/`, `server.js`, `index.html` | 0 emoticon ditemukan; seluruh ikon SVG inline seragam |
| U7 | CSS & Build | Properti `display` duplikat pada `.teams-event-block` | Dibersihkan di `src/styles/app.css`; `npm run build` selesai 133ms tanpa warning |
