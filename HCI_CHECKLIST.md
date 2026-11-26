# HCI_CHECKLIST.md — Daftar Periksa Prinsip HCI

Dibuat sesuai spesifikasi KelasKu untuk mata kuliah IMK, Universitas Gunadarma.

## Enam Prinsip HCI vs Tiap Layar

| Prinsip | Layar 1: Daftar Kelas | Layar 2: Detail Kelas | Layar 3: Detail Tugas | Layar 4: Form Jawaban | Layar 5: Konfirmasi | Tugas | Profil |
|---|---|---|---|---|---|---|---|
| **Consistency** | ✅ AppBar ungu, BottomNav, font Segoe UI | ✅ Tab konsisten, kartu seragam | ✅ AppBar + Badge Status sama | ✅ Gaya form, tombol, error konsisten | ✅ AppBar + tombol navigasi seragam | ✅ Kartu tugas sama dengan Layar 2 | ✅ Gaya card & button konsisten |
| **Readability** | ✅ Nama ≥16px, dosen 14px, kontras tinggi | ✅ Deskripsi 16px, deadline jelas | ✅ Instruksi multi-paragraf 16px, judul 20px bold | ✅ Label form 14px bold, error merah jelas | ✅ Teks konfirmasi ≥16px, ringkasan tabel | ✅ Judul 16px bold, deadline terlihat | ✅ Info profil terstruktur, cukup besar |
| **Clear Navigation** | ✅ Judul "KelasKu", BottomNav aktif, kartu kelas bisa diklik | ✅ Tombol kembali, tab Tugas/Chat jelas, kartu tugas aktif | ✅ Tombol kembali, tombol "Kerjakan Tugas"/"Kirim Ulang" | ✅ Tombol kembali di AppBar | ✅ Tanpa tombol kembali (by design), 2 tombol lanjutan | ✅ Ketuk tugas → Detail Tugas | ✅ Tab aktif di BottomNav |
| **Feedback** | ✅ Kartu aktif saat ditekan, badge jumlah tugas | ✅ Tab switch instan, status badge tugas real-time | ✅ Status badge berubah setelah kirim | ✅ Tombol nonaktif → aktif saat valid, loading 1 detik, Toast sukses | ✅ Animasi centang, ringkasan lengkap, Toast sukses | ✅ Status badge per tugas | ✅ Toast setelah simpan nama / reset |
| **Error Prevention** | ✅ Pencarian tidak crash jika kosong (empty state) | ✅ ID kelas salah → halaman "tidak ditemukan" | ✅ ID tugas salah → halaman "tidak ditemukan" | ✅ Validasi blur & submit, NPM hanya angka 8 digit, batas tipe/ukuran file, dialog konfirmasi, peringatan deadline lewat | ✅ Redirect ke #/kelas jika tidak ada data | ✅ Tidak ada aksi destruktif | ✅ Dialog konfirmasi sebelum reset |
| **User Needs** | ✅ Melihat semua kelas, jumlah tugas belum dikumpulkan, pencarian | ✅ Melihat daftar tugas + status, chat grup kelas | ✅ Membaca instruksi lengkap, melihat status, ringkasan jawaban lama | ✅ Mengisi & mengirim jawaban, upload berkas, draft tersimpan | ✅ Mendapat konfirmasi pengiriman yang jelas | ✅ Semua tugas terkelompok belum/sudah | ✅ Melihat profil, ubah nama chat, reset demo |

---

## Detail Penerapan Per Prinsip

### 1. Consistency (Konsistensi)
- **Palet warna:** `--primary #6264A7` digunakan di AppBar, tombol utama, tab aktif, border fokus
- **Font:** `Segoe UI, system-ui, sans-serif` di seluruh aplikasi melalui CSS variable `--font`
- **Istilah baku:** "Kerjakan Tugas", "Kirim Tugas", "Batal", "Kembali" — tidak berubah-ubah
- **Komponen bersama:** AppBar, BottomNav, Button, Card, Toast, Dialog, StatusBadge digunakan di semua layar
- **Radius & shadow:** `--radius-md: 8px`, `--shadow-sm` konsisten untuk kartu dan tombol

### 2. Readability (Keterbacaan)
- Teks isi minimal **16px** (`--text-base`), judul layar **20px bold** (`--text-xl`)
- Teks keterangan minimal **13px** (`--text-xs`)
- Kontras tinggi: teks `#252423` di atas `#FFFFFF` (rasio >7:1)
- Tidak ada teks huruf kapital semua, tidak ada italic kecil
- Tombol dan area ketuk minimal **44×44px** (tercantum di CSS)

### 3. Clear Navigation (Navigasi Jelas)
- Judul layar selalu terlihat di AppBar
- Tombol kembali di semua layar kecuali: Layar 1 (beranda) dan Layar 5 (konfirmasi)
- BottomNav dengan indikator tab aktif (garis atas + warna)
- Tidak ada tautan mati — semua rute terdaftar di router.js
- Rute tak dikenal → halaman "Halaman Tidak Ditemukan" dengan tombol kembali

### 4. Feedback (Umpan Balik)
- Kartu berubah (shadow + scale) saat ditekan
- Badge status berubah setelah tugas dikumpulkan (diambil dari localStorage)
- Toast muncul setelah aksi sukses/gagal, hilang otomatis 3 detik
- Indikator loading (spinner) selama 1 detik simulasi pengiriman
- Status koneksi chat: "Menyambungkan...", "Tersambung", "Terputus"
- Penghitung karakter real-time di textarea (120/500)

### 5. Error Prevention (Pencegahan Kesalahan)
- **Validasi form** saat `blur` (meninggalkan kolom) dan saat submit
- **Tombol "Kirim Tugas" nonaktif** sampai semua field valid
- **NPM:** hanya menerima angka, tepat 8 digit
- **Berkas:** hanya `.pdf`, `.docx`, `.zip`, maksimal 5 MB — ditolak jika tidak sesuai
- **Penghitung karakter** textarea (maks 500), berubah merah di atas 480
- **Dialog konfirmasi** sebelum mengirim tugas
- **Peringatan kuning** jika deadline sudah lewat
- **Draft tersimpan** di memori sesi (tidak hilang saat kembali)
- **Pesan error** merah, di bawah kolom, berisi cara memperbaiki

### 6. User Needs (Kebutuhan Pengguna)
- Mahasiswa dapat: melihat kelas ✅, melihat tugas + deadline ✅, membaca instruksi ✅
- Mahasiswa dapat: mengumpulkan tugas ✅, mendapat konfirmasi ✅
- Mahasiswa dapat: berdiskusi di chat grup kelas ✅
- Data tidak hilang: status tersimpan di localStorage, draft di sessionStorage sesi
- Reset demo tersedia untuk keperluan presentasi

---

## Daftar Periksa Tambahan

| Item | Status | Keterangan |
|---|---|---|
| Tidak ada horizontal scroll di 360px | ✅ | `overflow-x: hidden` di #app + max-width 100% |
| Tidak ada horizontal scroll di 390px | ✅ | Lebar acuan utama |
| Tidak ada horizontal scroll di 430px | ✅ | Dibatasi phone-frame max-width 420px |
| Tombol palsu (elemen tidak bisa diklik) | ✅ Tidak ada | Semua elemen yang terlihat seperti tombol bisa diklik |
| Tautan mati | ✅ Tidak ada | Semua rute terdaftar, rute salah → halaman 404 |
| Scroll samping | ✅ Tidak ada | Dilarang di CSS |
| Animasi tidak berhenti | ✅ Tidak ada | Hanya animasi `toastIn` (sekali) dan `popIn` (sekali) |
| Gambar tanpa alt | ✅ Tidak ada | Semua ikon berupa emoji/SVG dengan aria-label |
