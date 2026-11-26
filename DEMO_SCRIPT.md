# DEMO_SCRIPT.md — Skrip Demo KelasKu

**Durasi:** 5-7 menit  
**Pembagian:** 5 anggota kelompok, masing-masing 1 menit

---

## Persiapan Sebelum Demo

1. Jalankan: `npm start` → buka `http://localhost:3000`
2. Buka **dua tab browser** di URL yang sama (untuk demo chat)
3. Di Tab 2: buka halaman **Profil** → ubah nama chat menjadi **"Budi Santoso"** → Simpan
4. Tekan **Reset Data Demo** di halaman Profil Tab 1 untuk mulai dari kondisi bersih

---

## Urutan Demo

### 🧑‍💻 Anggota 1 — Halaman Utama & Navigasi (±1 menit)

**Yang didemonstrasikan:** Layar 1 (Daftar Kelas), BottomNav, tampilan mobile

1. Tunjukkan **bingkai HP** di tengah layar (mobile-first, 390px)
2. Scroll daftar 6 kelas — tunjukkan tile berwarna + badge jumlah tugas
3. Ketik di kolom pencarian: "Data" → filter langsung → "Pemrograman" → kelas lain muncul
4. Ketik kata tidak ada → tampil "Kelas tidak ditemukan"
5. Tunjukkan **Bottom Nav**: klik tab Tugas → kembali → tab Profil → kembali ke Kelas

**Poin HCI:** Consistency (AppBar + BottomNav sama di semua layar), Readability (teks ≥16px)

---

### 🧑‍💻 Anggota 2 — Detail Kelas & Chat Real-Time (±1.5 menit)

**Yang didemonstrasikan:** Layar 2, Tab Tugas, Tab Chat, Socket.IO

1. Ketuk kartu **"Pemrograman Berorientasi Objek"** → masuk Layar 2
2. Tunjukkan: header kelas (tile, nama dosen, jumlah mahasiswa), daftar tugas + badge status
3. Klik tab **"Percakapan"** → tunjukkan riwayat pesan awal (pesan dari dosen dan teman)
4. Status: "Menyambungkan..." → "Tersambung"
5. Ketik pesan dari **Tab 1** → Enter → pesan muncul di Tab 1 AND Tab 2 secara **langsung**
6. Balas dari **Tab 2** (nama "Budi Santoso") → pesan muncul di keduanya
7. Pindah ke kelas lain → tunjukkan pesan kelas A tidak muncul di kelas B

**Poin HCI:** User Needs (chat real-time), Feedback (status koneksi, pesan muncul langsung)

---

### 🧑‍💻 Anggota 3 — Detail Tugas & Status (±1 menit)

**Yang didemonstrasikan:** Layar 3, Badge Status, navigasi detail

1. Dari Layar 2 (tab Tugas), ketuk **"Laporan Praktikum Modul 5"** (status: Terkirim)
2. Tunjukkan: instruksi lengkap, deadline, poin, badge **"✅ Terkirim"**, ringkasan jawaban lama
3. Tombol yang muncul: **"Kirim Ulang"** (bukan "Kerjakan Tugas")
4. Tekan kembali → ketuk tugas lain yang **Belum Dikumpulkan**
5. Tunjukkan badge **"⏳ Belum Dikumpulkan"** dan tombol **"Kerjakan Tugas"**
6. Navigasi ke **halaman Tugas** → tunjukkan pengelompokan "Belum" vs "Sudah"

**Poin HCI:** Clear Navigation (tombol sesuai status), Readability (badge warna berbeda)

---

### 🧑‍💻 Anggota 4 — Form Pengumpulan & Validasi (±1.5 menit)

**Yang didemonstrasikan:** Layar 4, Error Prevention (inti demo HCI)

1. Dari Detail Tugas → klik **"Kerjakan Tugas"**
2. Tunjukkan form terisi otomatis (Nama + NPM dari data user)
3. **Demonstrasi Error Prevention:**
   - Hapus NPM → blur → error "NPM wajib diisi"
   - Ketik huruf di NPM → huruf tidak bisa masuk (hanya angka)
   - Ketik 5 digit → blur → "NPM harus 8 digit angka"
   - Hapus nama → blur → "Nama minimal 3 karakter"
4. Tunjukkan **penghitung karakter** textarea: ketik sampai mendekati 500
5. Coba upload file `.exe` → ditolak dengan pesan tipe berkas
6. Upload file `.pdf` valid → nama file + tombol Hapus muncul
7. Form valid → tombol **"Kirim Tugas" jadi aktif** (berubah dari abu-abu ke ungu)
8. Klik Kirim → **Dialog konfirmasi** → klik "Ya, Kirim" → loading 1 detik

**Poin HCI:** Error Prevention (utama), Feedback (tombol aktif/nonaktif, loading), Readability (error jelas)

---

### 🧑‍💻 Anggota 5 — Konfirmasi & Reset Demo (±1 menit)

**Yang didemonstrasikan:** Layar 5, Profil, Reset

1. Layar 5 tampil: **ikon centang animasi**, teks "Tugas Berhasil Dikirim!"
2. Tunjukkan kartu ringkasan: nama, NPM, jawaban, berkas, waktu kirim, status
3. Klik "Kembali ke Kelas" → badge tugas di Layar 2 sudah berubah jadi **"✅ Terkirim"**
4. Navigasi ke **Profil** → tunjukkan kolom nama chat
5. Klik **"Reset Data Demo"** → dialog konfirmasi → Ya, Reset
6. Redirect ke beranda → semua badge kembali ke kondisi awal
7. **Penutup:** "KelasKu siap untuk presentasi — semua fitur berjalan tanpa error"

**Poin HCI:** Feedback (konfirmasi yang jelas), User Needs (semua alur lengkap)

---

## Pembagian Bicara

| Anggota | Topik Bicara |
|---|---|
| 1 | Memperkenalkan aplikasi, menjelaskan tampilan mobile-first |
| 2 | Menjelaskan chat real-time dan Socket.IO |
| 3 | Menjelaskan manajemen tugas dan navigasi |
| 4 | Mendemonstrasikan prinsip Error Prevention |
| 5 | Menutup demo, menunjukkan Reset, merangkum 6 prinsip HCI |

---

## Cadangan Jika Ada Masalah

| Masalah | Solusi |
|---|---|
| Server tidak bisa jalan | Jalankan `npm install` ulang, cek Node.js terinstall |
| Chat tidak real-time | Cek konsol browser → pastikan Socket.IO terhubung |
| Data kacau | Profil → Reset Data Demo |
| Layar blank | Reload halaman, cek hash di URL |
