# KelasKu

> "Semua tugas kuliahmu, satu tempat"

Aplikasi web mobile-first untuk mahasiswa dan guru/dosen. Dibangun menggunakan **React (Vite)** di sisi frontend dan **Node.js (Express + Socket.IO)** di sisi backend dengan estetika **Liquid Glass**, ikon SVG inline tanpa emoticon, splash screen logo dinamis, fitur kalender, serta login 2 jalur (Mahasiswa & Guru/Dosen).

## Cara Menjalankan

```bash
# 1. Install dependensi
npm install

# 2. Build frontend React
npm run build

# 3. Jalankan server Node.js
npm start
```

Buka browser di **http://localhost:3000**

Untuk mode pengembangan frontend dengan hot-reload:

```bash
npm run dev
```

## Akun Demo Login

| Jalur | ID / Kredensial | Kata Sandi |
|---|---|---|
| **Mahasiswa** | NPM `12345678` | `mahasiswa123` |
| **Guru / Dosen** | NIDN `00112233` | `dosen123` |

## Teknologi

- **Frontend:** React 19, React Router DOM, Vite, CSS3 (Liquid Glass + CSS Variables), SVG Inline Icons
- **Backend:** Node.js, Express (REST API), Socket.IO (Chat Real-Time)

## Struktur Folder

```
Kelasku/
├── index.html
├── package.json
├── vite.config.mjs
├── server.js                      # Backend Node.js (Express API + Socket.IO)
├── dist/                          # Hasil build produksi React (auto-generated)
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/
    │   └── app.css                # Tema Liquid Glass & layout mobile-first
    ├── context/
    │   └── AppContext.jsx         # State auth, kelas, tugas, penilaian, toast, dialog
    ├── utils/
    │   └── format.js
    ├── components/
    │   ├── AppBar.jsx
    │   ├── BottomNav.jsx
    │   ├── Dialog.jsx
    │   ├── Icons.jsx              # Ikon SVG inline + Logo KelasKu
    │   ├── SplashScreen.jsx       # Start aplikasi (splash screen logo dinamis)
    │   ├── StatusBadge.jsx
    │   └── Toast.jsx
    └── pages/
        ├── LandingPage.jsx        # Halaman pembuka
        ├── LoginPage.jsx          # Login 2 jalur (Mahasiswa & Guru/Dosen)
        ├── ClassListPage.jsx      # Daftar kelas (Mahasiswa)
        ├── TeacherDashboardPage.jsx # Portal Guru (buat tugas & pantau kelas)
        ├── ClassDetailPage.jsx    # Detail kelas + tab Percakapan
        ├── ChatTab.jsx            # Chat real-time Socket.IO
        ├── AssignmentDetailPage.jsx # Detail tugas + form penilaian Guru
        ├── SubmitFormPage.jsx     # Form pengumpulan tugas + validasi HCI
        ├── SubmitSuccessPage.jsx  # Konfirmasi terkirim
        ├── AllAssignmentsPage.jsx # Semua tugas
        ├── CalendarPage.jsx       # Kalender jadwal & tenggat tugas
        └── ProfilePage.jsx        # Profil, nama chat, reset demo, keluar
```
