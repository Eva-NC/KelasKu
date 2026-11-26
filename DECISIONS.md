# DECISIONS.md — Catatan Keputusan

Dibuat oleh AI Agent sesuai spec KelasKu_PROJECT_SPEC.md.

| No | Keputusan | Alasan |
|---|---|---|
| 1 | Pesan chat awal per kelas didefinisikan langsung di `server.js` sebagai objek literal | Tidak ada database; spec meminta pesan awal ada agar demo tidak kosong |
| 2 | Draft form (Layar 4) disimpan di `sessionStorage` per tugasId | Spec meminta data tidak hilang saat tekan kembali; `sessionStorage` hilang saat tab ditutup, cocok untuk "sesi" |
| 3 | Validasi file (tipe + ukuran) dilakukan di sisi client sebelum submit | Tidak ada upload sungguhan; file hanya dibaca namanya untuk ringkasan konfirmasi |
| 4 | Font fallback `system-ui, sans-serif` tanpa memuat Segoe UI eksternal | Spec meminta tidak memuat font eksternal; Segoe UI sudah ada di Windows/macOS |
| 5 | Tombol "Reset Data Demo" di Profil menghapus key `kelasku_submissions` dari localStorage | Sesuai kontrak store.js di spec; fungsi `resetAll()` sudah menghandle ini |
| 6 | Kolom "Nama tampilan chat" disimpan di localStorage key `kelasku_chat_name` | Memungkinkan demo dua perangkat dengan nama berbeda sesuai spec |
| 7 | Socket.IO path default (`/socket.io`) | Server dan frontend berjalan di origin yang sama (port 3000), tidak perlu konfigurasi CORS khusus |
| 8 | Seluruh emoji diganti ikon SVG inline terpusat di `public/js/components/icons.js` | Menghindari tampilan generik dan menjaga konsistensi visual stroke 1.85px tanpa library eksternal |
| 9 | Material Liquid Glass (`backdrop-filter`, specular border, inner highlight) diterapkan pada AppBar, Bottom Dock, kartu ringkasan, Kalender, Dialog, Toast, dan Splash Screen | Memberikan kedalaman visual modern sambil tetap menjaga rasio kontras teks >= 4.5:1 sesuai prinsip HCI Readability |
| 10 | Fitur Kalender ditambahkan di `public/js/screens/calendar.js` dengan rute `#/kalender` dan tab BottomNav | Permintaan pengguna untuk memantau jadwal tenggat tugas secara bulanan dan langsung menuju Detail Tugas |
| 11 | Start aplikasi (splash screen) di `public/js/components/splashScreen.js` menampilkan logo SVG dinamis KelasKu | Animasi one-shot (~1.45 detik, dapat di-tap untuk melewati) sehingga tidak melanggar aturan larangan animasi looping tak berhenti |
