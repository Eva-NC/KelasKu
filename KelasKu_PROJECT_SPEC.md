# KelasKu: Spesifikasi Proyek untuk AI Coding Agent

> **BACA SELURUH FILE INI SEBELUM MENULIS KODE.**
> File ini adalah satu-satunya sumber kebenaran. Jangan menambah fitur, halaman, library, atau struktur di luar yang tertulis di sini. Kalau ada hal yang tidak dijelaskan, pilih opsi paling sederhana dan catat di `DECISIONS.md`, jangan berimprovisasi besar.

---

## 1. Ringkasan Proyek

- **Nama aplikasi:** KelasKu
- **Tagline:** "Semua tugas kuliahmu, satu tempat"
- **Jenis:** Web berbasis mobile (mobile-first), tampil seperti aplikasi HP.
- **Tema:** Edukasi. Kelas online mini dengan tampilan dan nuansa mirip Microsoft Teams (versi Education), tetapi fiturnya sengaja dibatasi.
- **Konteks tugas:** Tugas besar mata kuliah Interaksi Manusia dan Komputer (IMK), Universitas Gunadarma. Dinilai dari tiga hal: (1) Working Mobile UI, (2) penerapan prinsip HCI, (3) demonstrasi aplikasi dari awal sampai akhir.
- **Pengguna utama:** Mahasiswa. **Pengguna sekunder:** Dosen (hanya sebagai data contoh, tidak ada tampilan dosen).
- **Konteks penggunaan:** Mahasiswa memakai HP untuk melihat kelas, membaca tugas, dan mengumpulkan tugas, serta mengobrol dengan teman sekelas.

### Tugas Utama Pengguna (WAJIB, ini inti demo)

**Alur A: Kumpul Tugas Kuliah**

```
Daftar Kelas → Detail Kelas & Daftar Tugas → Detail Tugas → Isi/Unggah Jawaban → Konfirmasi Terkirim
```

### Fitur Tambahan: Chat Real-Time

Chat grup per kelas, terhubung real-time antar perangkat/tab. Ditempatkan sebagai tab di dalam layar Detail Kelas. **Chat tidak boleh mengganggu atau mengubah alur A.**

---

## 2. Aturan Keras (JANGAN DILANGGAR)

1. **Jangan membuat fitur di luar daftar** di bagian 4 dan 5. Tidak ada login sungguhan, tidak ada video call, tidak ada notifikasi push, tidak ada kalender, tidak ada panel dosen, tidak ada database.
2. **Frontend memakai HTML + CSS + JavaScript murni (vanilla).** Dilarang React, Vue, Angular, Tailwind, Bootstrap, atau framework lain. Alasan: 5 anggota kelompok harus mudah membaca dan menggabungkan kode.
3. **Backend hanya untuk chat real-time:** Node.js + Express + Socket.IO. Data chat disimpan **di memori server** (array), tanpa database. Data lain (kelas, tugas) adalah **data contoh statis** di file JS.
4. **Satu layar = satu file JS** (lihat struktur di bagian 6). Jangan menggabungkan beberapa layar dalam satu file.
5. **Jangan mengubah struktur folder, nama file, nama fungsi, dan kontrak data** di bagian 6 dan 7.
6. **Semua teks antarmuka dalam Bahasa Indonesia.** Kode dan komentar boleh Bahasa Inggris atau Indonesia, tapi konsisten.
7. **Mobile-first.** Lebar acuan 390px. Di layar desktop, tampilkan aplikasi di dalam bingkai tengah berlebar maksimum 420px (bingkai seperti HP), latar belakang di luarnya netral.
8. **Dilarang horizontal scroll** pada halaman mana pun.
9. **Jangan menulis kode di luar tahap yang sedang dikerjakan.** Ikuti urutan tahap di bagian 11 dan berhenti di tiap checkpoint.
10. **Setelah tiap tahap, jalankan aplikasi dan pastikan tidak ada error di console** sebelum lanjut.

---

## 3. Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | HTML5, CSS3 (CSS variables), JavaScript ES6+ (modul ES `type="module"`) |
| Routing | Hash router buatan sendiri (`#/kelas`, `#/kelas/:id`, dst.) |
| Backend chat | Node.js, Express, Socket.IO |
| Penyimpanan | Data statis di JS; status pengumpulan tugas di `localStorage`; pesan chat di memori server |
| Ikon | Emoji atau SVG inline. Jangan memakai library ikon eksternal |
| Font | `Segoe UI`, fallback `system-ui, sans-serif` (mirip Teams). Tidak perlu memuat font eksternal |

**Perintah jalan:** `npm install` lalu `npm start`, aplikasi tampil di `http://localhost:3000`.
Server Express juga melayani folder `public/` sebagai file statis, sehingga frontend dan chat berjalan dari satu alamat.

---

## 4. Tampilan dan Desain (Gaya Microsoft Teams Education)

### Palet Warna (definisikan sebagai CSS variables di `public/css/variables.css`)

| Variabel | Nilai | Kegunaan |
|---|---|---|
| `--primary` | `#6264A7` | Warna utama (ungu Teams), header, tombol utama |
| `--primary-dark` | `#464775` | Tombol saat ditekan, aksen gelap |
| `--primary-light` | `#E8EBFA` | Latar kartu terpilih, chip |
| `--bg` | `#F5F5F5` | Latar halaman |
| `--surface` | `#FFFFFF` | Kartu, form |
| `--text` | `#252423` | Teks utama |
| `--text-muted` | `#605E5C` | Teks sekunder |
| `--border` | `#E1DFDD` | Garis pemisah |
| `--success` | `#237B4B` | Status "Terkirim", pesan sukses |
| `--warning` | `#C19C00` | Status "Mendekati deadline" |
| `--danger` | `#C4314B` | Error, "Terlambat" |

### Aturan Tipografi dan Visual

- Ukuran teks isi minimal **16px**. Judul layar 20px bold. Teks kecil (keterangan) minimal 13px.
- **Dilarang** teks huruf kapital semua, teks italic kecil, kontras rendah, dan animasi yang berjalan terus.
- Tombol dan area ketuk minimal **44x44px**.
- Sudut membulat 8px untuk kartu dan tombol. Bayangan tipis pada kartu.
- Kartu kelas memakai **kotak warna dengan inisial kelas** (mirip tile kelas Teams), tiap kelas punya warna aksen sendiri.

### Komponen Bersama (di `public/js/components/`)

Semua layar WAJIB memakai komponen ini agar konsisten:

| Komponen | File | Fungsi |
|---|---|---|
| App Bar | `appBar.js` | Header ungu: tombol kembali (jika bukan layar utama), judul layar |
| Bottom Nav | `bottomNav.js` | Tab bawah: **Kelas**, **Tugas**, **Profil** (tab aktif diberi warna dan garis) |
| Button | `button.js` | Tombol primer, sekunder, dan status nonaktif |
| Card | `card.js` | Kartu dasar |
| Toast | `toast.js` | Pesan singkat (sukses/error), hilang otomatis 3 detik |
| Dialog | `dialog.js` | Dialog konfirmasi ("Yakin ingin kirim?") |
| Badge Status | `statusBadge.js` | "Belum dikumpulkan", "Terkirim", "Terlambat" dengan warna berbeda |

---

## 5. Daftar Layar dan Spesifikasi Detail

Total **5 layar utama alur A** + layar pendukung (Tugas, Profil) + tab Chat. Tiap layar dimiliki satu anggota (lihat bagian 10).

### Layar 1: Daftar Kelas (`#/kelas`)  [Beranda]

- App Bar: judul "KelasKu", tanpa tombol kembali.
- Sapaan: "Halo, Andi Pratama" dan keterangan "Semester 5 · Informatika".
- Kolom **pencarian kelas** (cari berdasarkan nama kelas atau dosen, hasil terfilter langsung saat mengetik). Jika tidak ada hasil: tampilkan "Kelas tidak ditemukan. Coba kata kunci lain."
- Daftar **kartu kelas** (6 kelas contoh). Tiap kartu: tile inisial berwarna, nama kelas, nama dosen, dan badge "N tugas belum dikumpulkan" (angka dihitung dari data nyata).
- Ketuk kartu → `#/kelas/:id`.
- Bottom Nav tampil.

### Layar 2: Detail Kelas & Daftar Tugas (`#/kelas/:id`)

- App Bar: tombol kembali (ke `#/kelas`), judul nama kelas.
- Header kelas: tile inisial, nama dosen, jumlah mahasiswa.
- **Dua tab:** `Tugas` (default) dan `Percakapan` (chat, lihat bagian 8).
- Tab Tugas: daftar kartu tugas, urut berdasarkan deadline terdekat. Tiap kartu: judul tugas, deadline ("Batas: 28 Nov 2026, 23:59"), Badge Status. Tugas yang lewat deadline dan belum dikumpulkan diberi badge "Terlambat" (merah).
- Ketuk kartu tugas → `#/kelas/:id/tugas/:tugasId`.
- Jika kelas tidak ada (ID salah): tampilkan "Kelas tidak ditemukan" dengan tombol "Kembali ke Daftar Kelas".

### Layar 3: Detail Tugas (`#/kelas/:id/tugas/:tugasId`)

- App Bar: tombol kembali, judul "Detail Tugas".
- Isi: judul tugas, nama kelas, deskripsi/instruksi (beberapa paragraf pendek), deadline, poin maksimal, Badge Status.
- Jika status **Belum dikumpulkan**: tombol utama "Kerjakan Tugas" → `#/kelas/:id/tugas/:tugasId/kumpul`.
- Jika status **Terkirim**: tampilkan ringkasan jawaban yang sudah dikirim, waktu kirim, dan tombol "Kirim Ulang" (menuju form yang sama dengan data lama terisi). Tanpa tombol "Kerjakan Tugas".

### Layar 4: Isi / Unggah Jawaban (`#/kelas/:id/tugas/:tugasId/kumpul`)

Form pengumpulan. Ini layar tempat **Error Prevention** paling banyak ditunjukkan.

| Kolom | Tipe | Aturan validasi |
|---|---|---|
| Nama lengkap | teks | Wajib. Minimal 3 karakter. Terisi otomatis "Andi Pratama" |
| NPM | teks angka | Wajib. Hanya angka. Tepat 8 digit |
| Jawaban/Catatan | textarea | Wajib jika tidak ada file. Maksimal 500 karakter dengan penghitung "120/500" |
| Berkas tugas | input file | Opsional bila ada jawaban teks. Hanya `.pdf`, `.docx`, `.zip`. Maksimal 5 MB. Tampilkan nama file dan tombol "Hapus" |

Aturan perilaku:
- Minimal salah satu dari **jawaban teks** atau **berkas** harus ada. Jika keduanya kosong, tampilkan error "Isi jawaban atau unggah berkas terlebih dahulu."
- Validasi saat kolom ditinggalkan (blur) dan saat tombol ditekan. Pesan error **merah, di bawah kolom**, jelas dan berisi cara memperbaiki (contoh: "NPM harus 8 digit angka").
- Tombol "Kirim Tugas" **nonaktif** (abu-abu) selama form belum valid.
- Jika tugas sudah lewat deadline: tampilkan peringatan kuning "Batas waktu sudah lewat. Tugas akan ditandai terlambat." Pengiriman tetap diperbolehkan.
- Tombol "Kirim Tugas" membuka **Dialog Konfirmasi**: "Kirim tugas sekarang? Anda masih dapat mengirim ulang." dengan tombol "Batal" dan "Ya, Kirim".
- Setelah "Ya, Kirim": tampilkan indikator memuat selama 1 detik (simulasi), simpan ke `localStorage`, lalu pindah ke Layar 5.
- Data yang sudah diisi **tidak hilang** bila pengguna menekan kembali lalu masuk lagi (simpan draft di memori sesi).

### Layar 5: Konfirmasi Terkirim (`#/kelas/:id/tugas/:tugasId/selesai`)

- App Bar: judul "Tugas Terkirim", **tanpa tombol kembali** (agar tidak kembali ke form).
- Ikon centang hijau besar dan teks "Tugas berhasil dikirim!"
- Kartu ringkasan: nama tugas, nama kelas, nama dan NPM, jenis jawaban (teks/berkas + nama berkas), waktu kirim, status ("Terkirim" atau "Terlambat").
- Dua tombol: "Kembali ke Kelas" (→ `#/kelas/:id`, badge tugas sudah berubah jadi Terkirim) dan "Lihat Semua Tugas" (→ `#/tugas`).
- Jika layar ini dibuka tanpa data pengiriman (misal diketik manual di URL): alihkan ke `#/kelas`.

### Layar Pendukung (sederhana, jangan dikembangkan lebih)

- **Tugas** (`#/tugas`): daftar semua tugas dari semua kelas, dikelompokkan "Belum dikumpulkan" dan "Sudah dikumpulkan". Ketuk → Detail Tugas.
- **Profil** (`#/profil`): kartu statis berisi nama, NPM, program studi, dan tombol "Reset Data Demo" (menghapus `localStorage` + konfirmasi dialog) untuk mengulang demo.

---

## 6. Struktur Folder (WAJIB sama persis)

```
kelasku/
├── package.json
├── server.js                      # Express + Socket.IO (chat)
├── DECISIONS.md                   # catatan keputusan kecil (dibuat agent)
├── README.md                      # cara menjalankan
└── public/
    ├── index.html                 # satu-satunya HTML, memuat #app
    ├── css/
    │   ├── variables.css          # warna, spasi, radius
    │   ├── base.css               # reset, tipografi, bingkai mobile
    │   └── components.css         # gaya komponen bersama
    └── js/
        ├── main.js                # entry: inisialisasi router
        ├── router.js              # hash router
        ├── store.js               # akses localStorage (status tugas)
        ├── data.js                # data contoh (kelas, tugas, pengguna)
        ├── utils.js               # format tanggal, helper
        ├── components/
        │   ├── appBar.js
        │   ├── bottomNav.js
        │   ├── button.js
        │   ├── card.js
        │   ├── toast.js
        │   ├── dialog.js
        │   └── statusBadge.js
        └── screens/
            ├── classList.js       # Layar 1
            ├── classDetail.js     # Layar 2 (tab Tugas + memuat tab chat)
            ├── chatTab.js         # Tab Percakapan (Socket.IO client)
            ├── assignmentDetail.js# Layar 3
            ├── submitForm.js      # Layar 4
            ├── submitSuccess.js   # Layar 5
            ├── allAssignments.js  # Layar pendukung Tugas
            └── profile.js         # Layar pendukung Profil
```

---

## 7. Kontrak Teknis (Jangan Diubah)

### 7.1 Kontrak Router

Setiap file di `screens/` mengekspor **satu fungsi default** dengan bentuk:

```js
export default function render(container, params) {
  // container: elemen DOM tujuan, kosongkan lalu isi
  // params: objek parameter URL, mis. { id: "pbo", tugasId: "t2" }
}
```

Daftar rute di `router.js`:

| Hash | Layar |
|---|---|
| `#/kelas` (default dan `#/`) | classList |
| `#/kelas/:id` | classDetail |
| `#/kelas/:id/tugas/:tugasId` | assignmentDetail |
| `#/kelas/:id/tugas/:tugasId/kumpul` | submitForm |
| `#/kelas/:id/tugas/:tugasId/selesai` | submitSuccess |
| `#/tugas` | allAssignments |
| `#/profil` | profile |

Rute tak dikenal → tampilkan halaman "Halaman tidak ditemukan" dengan tombol ke `#/kelas`. Tidak boleh ada tautan mati.

### 7.2 Kontrak Data (`data.js`)

```js
export const currentUser = { nama: "Andi Pratama", npm: "12345678", prodi: "Informatika", semester: 5 };

export const classes = [
  { id: "pbo", nama: "Pemrograman Berorientasi Objek", dosen: "Dr. Sinta Wijaya", mahasiswa: 38, warna: "#6264A7" },
  // total 6 kelas, id unik, warna berbeda
];

export const assignments = [
  { id: "t1", kelasId: "pbo", judul: "Laporan Praktikum Modul 5", deskripsi: "…", deadline: "2026-11-28T23:59:00", poin: 100 },
  // 3-4 tugas per kelas; sebagian deadline lewat, sebagian masih jauh
];
```

Aturan data contoh: minimal 6 kelas dan 18 tugas. Sertakan minimal **satu tugas yang sudah lewat deadline** dan **satu tugas yang sudah berstatus Terkirim** sejak awal (diisi lewat seed di `store.js` saat `localStorage` kosong) agar demo terlihat hidup.

### 7.3 Kontrak Penyimpanan (`store.js`)

Kunci `localStorage`: `kelasku_submissions`. Bentuk:

```js
{
  "<tugasId>": {
    nama, npm, jawaban, namaBerkas, waktuKirim, // ISO string
    status: "terkirim" | "terlambat"
  }
}
```

Fungsi yang diekspor: `getSubmission(tugasId)`, `saveSubmission(tugasId, data)`, `getAllSubmissions()`, `resetAll()`, `getStatus(assignment)` (mengembalikan `"belum" | "terkirim" | "terlambat"`).

Semua akses `localStorage` dibungkus `try/catch`.

### 7.4 Kontrak Event Chat (Socket.IO)

| Arah | Event | Payload |
|---|---|---|
| Klien → Server | `join` | `{ kelasId, nama }` |
| Klien → Server | `chat:send` | `{ kelasId, nama, teks }` |
| Server → Klien | `chat:history` | `[ { id, kelasId, nama, teks, waktu } ]` (maks 50 pesan terakhir kelas itu) |
| Server → Klien | `chat:message` | `{ id, kelasId, nama, teks, waktu }` |
| Server → Klien | `chat:typing` | `{ nama }` (opsional) |

Server memakai **room per kelas** (`socket.join(kelasId)`) sehingga pesan hanya sampai ke anggota kelas yang sama.

---

## 8. Spesifikasi Chat Real-Time (Tab "Percakapan")

Berada di dalam Layar 2 (tab kedua), dikerjakan di `chatTab.js`.

- Tampilan seperti obrolan Teams: gelembung pesan, nama pengirim, jam kirim (HH:mm).
- Pesan milik sendiri di **kanan** (warna `--primary-light`), pesan orang lain di **kiri** (putih).
- Kolom ketik di bawah (di atas Bottom Nav) dengan tombol "Kirim". Enter juga mengirim.
- **Validasi:** pesan kosong atau hanya spasi tidak dikirim (tombol Kirim nonaktif). Maksimal 300 karakter.
- Saat tab dibuka: tampilkan riwayat (`chat:history`), gulir otomatis ke pesan terbaru.
- Pesan baru dari klien lain muncul **tanpa memuat ulang**. Jika pengguna sedang menggulir ke atas, jangan paksa turun, tampilkan tombol kecil "Pesan baru ↓".
- Status koneksi: tampilkan "Menyambungkan…" saat belum tersambung dan "Terputus. Mencoba lagi…" bila koneksi putus. Pesan tidak boleh hilang diam-diam.
- Nama pengirim diambil dari `currentUser.nama`. Untuk demo dua perangkat, sediakan opsi sederhana di Profil: kolom "Nama tampilan chat" (disimpan di `localStorage`, bawaan "Andi Pratama") agar dua peserta demo bisa berbeda nama.
- Server memberi 2-3 pesan awal contoh per kelas (dari "Dr. [dosen]" dan teman) agar chat tidak kosong.
- **Batasan:** tanpa kirim gambar/file di chat, tanpa edit/hapus pesan, tanpa reaksi, tanpa pesan pribadi.

---

## 9. Penerapan Prinsip HCI (WAJIB tampak jelas)

Agent harus menerapkan dan menandai (komentar `// HCI: <prinsip>` di kode) enam prinsip dari materi M15:

| Prinsip | Wujud di KelasKu |
|---|---|
| **Consistency** | Palet, font, App Bar, Bottom Nav, gaya tombol dan kartu sama di semua layar. Istilah tombol baku: "Kerjakan Tugas", "Kirim Tugas", "Batal", "Kembali". Semua lewat komponen bersama |
| **Readability** | Teks ≥16px, kontras tinggi (≥ 4.5:1), tidak ada huruf kapital semua, tidak ada teks kecil italic |
| **Clear Navigation** | Judul layar selalu terlihat, tombol kembali di semua layar kecuali layar utama dan layar konfirmasi, Bottom Nav dengan tab aktif jelas, tidak ada tautan mati |
| **Feedback** | Kartu berubah saat ditekan, badge status berubah setelah kirim, Toast saat sukses/gagal, indikator memuat saat mengirim, status koneksi chat |
| **Error Prevention** | Validasi form, tombol kirim nonaktif sampai valid, batas ukuran/tipe berkas, penghitung karakter, dialog konfirmasi sebelum kirim, peringatan deadline lewat, pesan error yang menjelaskan perbaikan |
| **User Needs** | Mahasiswa dapat: melihat kelas, melihat tugas dan deadline, membaca instruksi, mengumpulkan tugas, mendapat konfirmasi, dan berdiskusi dengan teman |

Hindari desain buruk dari materi M13: tombol palsu (elemen mirip tombol tapi tidak bisa diklik), tautan mati, scroll samping, animasi yang tidak berhenti, dan gambar tanpa teks alternatif (`alt`).

Buat file `HCI_CHECKLIST.md` berisi tabel enam prinsip x tiap layar dengan kolom ✅/❌ dan keterangan singkat.

---

## 10. Pembagian Kerja Kelompok (5 Orang) → Dipetakan ke File

Agent harus menyusun kode sehingga tiap anggota bisa mengerjakan filenya **tanpa mengubah file milik orang lain**.

| Anggota | Layar yang dimiliki | File milik | Peran tambahan |
|---|---|---|---|
| 1 (Ketua) | Layar 1: Daftar Kelas | `classList.js`, `main.js`, `data.js`, `variables.css`, `base.css`, `server.js` | Kerangka bersama, penggabungan, server |
| 2 | Layar 2: Detail Kelas + tab Chat | `classDetail.js`, `chatTab.js`, `router.js`, `bottomNav.js`, `appBar.js` | Navigasi dan chat |
| 3 | Layar 3: Detail Tugas | `assignmentDetail.js`, `allAssignments.js`, `button.js`, `card.js`, `statusBadge.js` | Interaksi dasar |
| 4 | Layar 4: Isi/Unggah Jawaban | `submitForm.js`, `dialog.js`, `toast.js`, `utils.js` | Prinsip HCI dan validasi |
| 5 | Layar 5: Konfirmasi + Profil | `submitSuccess.js`, `profile.js`, `store.js` | Pengujian dan demo |

Tambahkan komentar header di tiap file: `// Pemilik: Anggota N` agar jelas.

---

## 11. Urutan Pengerjaan untuk Agent (Ikuti Berurutan, Berhenti di Tiap Checkpoint)

**Tahap 0: Persiapan**
- Buat struktur folder bagian 6, `package.json` (dependensi: `express`, `socket.io`; skrip `start`: `node server.js`), dan `README.md`.
- ✅ Checkpoint: `npm install` berhasil.

**Tahap 1: Fondasi**
- `index.html`, `variables.css`, `base.css`, `components.css`, bingkai mobile.
- `router.js` + `main.js` dengan 7 rute dan layar placeholder (judul saja).
- Seluruh komponen bersama di `components/`.
- `data.js`, `store.js`, `utils.js`.
- ✅ Checkpoint: `npm start`, pindah antar rute lewat hash, bingkai mobile tampil, tanpa error console.

**Tahap 2: Layar alur A (satu per satu sesuai urutan)**
- Layar 1 → 2 (tab Tugas saja, tab Percakapan berupa placeholder) → 3 → 4 → 5, lalu Tugas dan Profil.
- ✅ Checkpoint: alur A lengkap dari Daftar Kelas sampai Konfirmasi dapat dijalankan tanpa error. Status tugas berubah menjadi Terkirim di Layar 2 dan 3.

**Tahap 3: Chat real-time**
- `server.js`: Socket.IO, room per kelas, riwayat memori, pesan awal contoh.
- `chatTab.js` sesuai bagian 8.
- ✅ Checkpoint: buka dua tab browser, kirim pesan di satu tab, muncul di tab lain secara langsung. Pesan di kelas A tidak muncul di kelas B.

**Tahap 4: Penerapan HCI dan perapian**
- Periksa enam prinsip di semua layar, perbaiki yang kurang.
- Tulis `HCI_CHECKLIST.md`.
- ✅ Checkpoint: tidak ada horizontal scroll di lebar 360px, 390px, dan 430px.

**Tahap 5: Pengujian**
- Jalankan skenario uji bagian 12, isi tabel hasil di `TEST_REPORT.md` (kolom: No, Langkah, Hasil diharapkan, Hasil sebenarnya, Status/Perbaikan). Perbaiki bug yang ditemukan.
- ✅ Checkpoint: semua skenario lulus.

**Tahap 6: Demo**
- Buat `DEMO_SCRIPT.md`: urutan demo 5-7 menit dan pembagian bicara 5 anggota.
- Pastikan tombol "Reset Data Demo" berfungsi.

---

## 12. Skenario Uji Wajib

| No | Skenario | Hasil yang diharapkan |
|---|---|---|
| T1 | Alur normal A: pilih kelas → pilih tugas → Kerjakan Tugas → isi valid → Kirim → Ya, Kirim | Layar Konfirmasi tampil, status tugas jadi Terkirim di Layar 2, 3, dan halaman Tugas |
| T2 | Kirim form kosong | Tombol Kirim nonaktif, pesan error tampil |
| T3 | NPM berisi huruf atau bukan 8 digit | Pesan error "NPM harus 8 digit angka" |
| T4 | Unggah file `.exe` atau >5 MB | File ditolak dengan pesan jelas |
| T5 | Kirim tugas yang sudah lewat deadline | Peringatan tampil, status akhir "Terlambat" |
| T6 | Tekan kembali dari form lalu masuk lagi | Isian tidak hilang |
| T7 | Kirim ulang tugas yang sudah Terkirim | Form terisi data lama, data tersimpan diperbarui |
| T8 | Buka URL ngawur (`#/abc`) dan ID kelas salah | Halaman "tidak ditemukan" dengan tombol kembali, tanpa error |
| T9 | Buka Layar 5 langsung lewat URL tanpa mengirim | Dialihkan ke `#/kelas` |
| T10 | Chat: kirim pesan dari dua tab/perangkat di kelas sama | Pesan muncul real-time di keduanya |
| T11 | Chat: pesan kosong, pesan >300 karakter | Ditolak/dibatasi |
| T12 | Chat: matikan server lalu nyalakan lagi | Status "Terputus" lalu tersambung kembali |
| T13 | Reset Data Demo | Semua status kembali ke kondisi awal |

---

## 13. Kriteria Selesai (Definition of Done)

- [ ] `npm install && npm start` langsung jalan di `http://localhost:3000`.
- [ ] Alur A berjalan dari awal sampai akhir tanpa error console.
- [ ] Chat real-time berfungsi antar dua tab/perangkat dengan room per kelas.
- [ ] Lima layar alur A + layar Tugas dan Profil lengkap, navigasi dan tautan tidak ada yang mati.
- [ ] Enam prinsip HCI terterapkan dan terdokumentasi di `HCI_CHECKLIST.md`.
- [ ] Tampilan nyaman di 360px-430px, tanpa horizontal scroll.
- [ ] `TEST_REPORT.md`, `DEMO_SCRIPT.md`, `DECISIONS.md`, dan `README.md` ada.
- [ ] Struktur folder dan kontrak bagian 6 dan 7 tidak berubah.

---

## 14. Cara Memberi Laporan Tiap Tahap

Di akhir tiap tahap, tulis laporan singkat (maks 5 baris): apa yang selesai, file yang dibuat/diubah, hasil checkpoint, dan masalah yang ditemukan. **Lalu berhenti dan tunggu perintah "lanjut".** Jangan lanjut ke tahap berikutnya sebelum diperintah.
