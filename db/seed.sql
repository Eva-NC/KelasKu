-- KelasKu — Data Awal (Seed) PostgreSQL
-- 8 Mata Kuliah sesuai kurikulum + tepat 3 sampel tugas per kelas (24 tugas)

-- 1. Kelas (8 mata kuliah, IMK diampu oleh Syahdu Zahara)
INSERT INTO classes (id, nama, dosen, mahasiswa_count, warna) VALUES
  ('pweb', 'Pemrograman WEB', 'Dr. Sinta Wijaya', 38, '#6264A7'),
  ('skk', 'Sistem Keamanan Komputer', 'Dr. Hendro Prasetyo', 36, '#B43B57'),
  ('ka', 'Kecerdasan Artificial', 'Dr. Bayu Nugroho', 34, '#73AA24'),
  ('grafkom', 'Grafik Komputer', 'Ir. Dimas Prakoso', 40, '#7C3AED'),
  ('sbd1', 'Sistem Basis Data 1', 'Dr. Rina Kusuma', 35, '#038387'),
  ('imk', 'Interaksi Manusia & Komputer', 'Syahdu Zahara', 42, '#D74108'),
  ('paa', 'Peranc. & Analisis Algoritma', 'Prof. Wahyu Santoso', 39, '#4F6BED'),
  ('jarkom', 'Jaringan Komputer', 'Dr. Agus Susanto', 40, '#E97548')
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  dosen = EXCLUDED.dosen,
  mahasiswa_count = EXCLUDED.mahasiswa_count,
  warna = EXCLUDED.warna;

-- 2. Tugas (Tepat 3 sampel tugas per kelas = 24 tugas)
INSERT INTO assignments (id, kelas_id, judul, deskripsi, deadline, poin) VALUES
  -- Pemrograman WEB (3 tugas)
  ('pweb-1', 'pweb', 'Landing Page Responsif HTML & CSS', E'Buat halaman landing page responsif menggunakan HTML5 semantik dan CSS Flexbox/Grid. Pastikan tampilan rapi di ukuran mobile dan desktop.', '2026-11-26 20:00:00', 100),
  ('pweb-2', 'pweb', 'REST API Sederhana dengan Node.js', E'Implementasikan endpoint CRUD menggunakan Express.js beserta validasi input dasar. Sertakan dokumentasi pengujian endpoint.', '2026-12-02 23:59:00', 120),
  ('pweb-3', 'pweb', 'Integrasi Frontend React & Backend', E'Hubungkan komponen React dengan API backend untuk menampilkan dan menyimpan data secara dinamis.', '2026-12-10 23:59:00', 150),

  -- Sistem Keamanan Komputer (3 tugas)
  ('skk-1', 'skk', 'Analisis Kriptografi Simetris AES', E'Bandingkan cara kerja AES-128 dan AES-256 serta jelaskan penerapannya pada keamanan data modern dalam format PDF.', '2026-11-25 23:59:00', 100),
  ('skk-2', 'skk', 'Studi Kasus Serangan OWASP Top 10', E'Pilih 3 kerentanan dari daftar OWASP Top 10, jelaskan skenario serangan, dan tuliskan langkah mitigasinya.', '2026-12-01 23:59:00', 120),
  ('skk-3', 'skk', 'Konfigurasi Firewall & Hardening Server', E'Buat laporan praktikum konfigurasi aturan firewall dasar dan praktik hardening untuk server Linux.', '2026-12-11 23:59:00', 100),

  -- Kecerdasan Artificial (3 tugas)
  ('ka-1', 'ka', 'Implementasi Algoritma Klasifikasi', E'Implementasikan K-NN, Naive Bayes, dan Decision Tree menggunakan Python dan scikit-learn pada dataset Iris lalu bandingkan akurasinya.', '2026-11-27 23:59:00', 150),
  ('ka-2', 'ka', 'Pencarian Heuristik A* pada Peta', E'Buat simulasi algoritma pencarian jalur terpendek menggunakan A* Search dan analisis kompleksitas waktunya.', '2026-12-04 23:59:00', 100),
  ('ka-3', 'ka', 'Resume Paper Survey Deep Learning', E'Buat ringkasan terstruktur (500-700 kata) mengenai perkembangan arsitektur Deep Learning modern.', '2026-12-14 23:59:00', 80),

  -- Grafik Komputer (3 tugas)
  ('grafkom-1', 'grafkom', 'Transformasi Geometri 2D (Canvas)', E'Implementasikan translasi, rotasi, dan skala pada objek 2D menggunakan HTML5 Canvas atau OpenGL.', '2026-11-28 23:59:00', 100),
  ('grafkom-2', 'grafkom', 'Algoritma Garis Bresenham & Lingkaran', E'Buat program visualisasi pembentukan garis Bresenham dan lingkaran Midpoint beserta laporan analisis piksel.', '2026-12-05 23:59:00', 100),
  ('grafkom-3', 'grafkom', 'Pemodelan & Pencahayaan Objek 3D', E'Rancang objek 3D sederhana dengan model pencahayaan Phong dan kumpulkan tangkapan layar hasil render.', '2026-12-15 23:59:00', 150),

  -- Sistem Basis Data 1 (3 tugas)
  ('sbd1-1', 'sbd1', 'ER Diagram Sistem Rumah Sakit', E'Buat Entity-Relationship Diagram mencakup Pasien, Dokter, Kamar, Obat, Resep, dan Jadwal Praktek lengkap dengan kardinalitasnya.', '2026-11-29 23:59:00', 100),
  ('sbd1-2', 'sbd1', 'Normalisasi Tabel UNF hingga 3NF', E'Lakukan normalisasi tabel faktur penjualan dari bentuk tidak normal sampai 3NF disertai penjelasan ketergantungan fungsional.', '2026-12-03 23:59:00', 90),
  ('sbd1-3', 'sbd1', 'Implementasi Query SQL PostgreSQL', E'Buat skema DDL, data DML, serta 10 query JOIN dan agregasi menggunakan PostgreSQL.', '2026-12-12 23:59:00', 120),

  -- Interaksi Manusia & Komputer (3 tugas)
  ('imk-1', 'imk', 'Analisis UX Aplikasi E-Commerce', E'Lakukan evaluasi UX terhadap satu aplikasi mobile menggunakan 10 Heuristic Nielsen dan susun rekomendasi perbaikannya.', '2026-11-26 23:59:00', 150),
  ('imk-2', 'imk', 'Wireframe & Prototipe KelasKu', E'Buat wireframe dan alur navigasi lengkap aplikasi KelasKu dengan menerapkan 6 prinsip dasar HCI.', '2026-12-04 23:59:00', 120),
  ('imk-3', 'imk', 'Laporan Usability Testing Peer Review', E'Lakukan pengujian usability dengan metode think-aloud protocol dan dokumentasikan minimal 5 temuan perbaikan.', '2026-12-16 23:59:00', 100),

  -- Peranc. & Analisis Algoritma (3 tugas)
  ('paa-1', 'paa', 'Analisis Kompleksitas Big-O Sorting', E'Bandingkan performa Merge Sort, Quick Sort, dan Heap Sort secara teoritis dan eksperimental pada berbagai ukuran input.', '2026-11-27 18:00:00', 100),
  ('paa-2', 'paa', 'Strategi Divide & Conquer dan Greedy', E'Selesaikan 3 soal optimasi menggunakan pendekatan Greedy serta buktikan keoptimalannya.', '2026-12-06 23:59:00', 110),
  ('paa-3', 'paa', 'Dynamic Programming: Knapsack Problem', E'Implementasikan solusi 0/1 Knapsack menggunakan memoization dan tabulation serta bandingkan penggunaan memorinya.', '2026-12-17 23:59:00', 130),

  -- Jaringan Komputer (3 tugas)
  ('jarkom-1', 'jarkom', 'Subnetting IPv4 & Perancangan Topologi', E'Rancang pembagian subnet /24 untuk 4 divisi kantor beserta tabel alokasi alamat IP dan gateway.', '2026-11-24 23:59:00', 100),
  ('jarkom-2', 'jarkom', 'Konfigurasi Routing OSPF Packet Tracer', E'Bangun topologi 4 router menggunakan Cisco Packet Tracer dan pastikan seluruh host saling terhubung melalui OSPF.', '2026-12-07 23:59:00', 120),
  ('jarkom-3', 'jarkom', 'Analisis Paket TCP/HTTP dengan Wireshark', E'Lakukan capture trafik jaringan selama 5 menit menggunakan Wireshark dan analisis proses 3-way handshake TCP.', '2026-12-18 23:59:00', 100)
ON CONFLICT (id) DO NOTHING;

-- 3. Pengumpulan awal contoh (atas nama Adib Ilman)
INSERT INTO submissions (tugas_id, nama, npm, jawaban, nama_berkas, waktu_kirim, status, nilai, catatan_guru) VALUES
  ('pweb-1', 'Adib Ilman', '12345678', 'Landing page responsif sudah selesai dibuat dengan Flexbox dan CSS Grid.', 'LandingPage_Adib.zip', NOW() - INTERVAL '1 day', 'terkirim', 94, 'Layout responsif sangat rapi dan terstruktur.'),
  ('imk-1', 'Adib Ilman', '12345678', 'Laporan evaluasi 10 Heuristic Nielsen beserta rekomendasi perbaikan antarmuka sudah dilampirkan.', 'AnalisisUX_Adib.pdf', NOW() - INTERVAL '6 hours', 'terkirim', NULL, '')
ON CONFLICT (tugas_id) DO NOTHING;
