# MyJobTracker

Aplikasi web Job Application Tracker berbasis HTML, CSS, dan JavaScript murni (SPA tanpa build tool), terhubung dengan **Supabase** untuk autentikasi & database, serta siap deploy di **Netlify**.

## Fitur Utama
- **Dashboard:** Ringkasan statistik lamaran, grafik aktivitas mingguan, distribusi status, lamaran terbaru, dan reminder mendatang.
- **Applications:** Daftar lamaran lengkap dengan pencarian, filter status, pengurutan, serta tambah/edit/hapus.
- **Detail Lamaran:** Informasi pekerjaan, catatan, timeline, dan reminder per lamaran.
- **Tracker (Kanban):** Papan 5 kolom (*Wishlist, Applied, Interview, Offer, Rejected*) dengan drag-and-drop.
- **Calendar & Reminders:** Kalender bulanan untuk jadwal interview, deadline, dan pengingat.
- **Analytics:** Funnel lamaran, sumber terbaik, tipe pekerjaan, dan insight.
- **Profile & Auth:** Login/Register via Supabase Auth, edit profil, preferensi notifikasi, dan tombol isi/hapus data contoh.

## Struktur Folder
```
MyJobTracker/
├─ index.html
├─ netlify.toml
├─ pages/
│  ├─ login.html
│  └─ register.html
└─ assets/
   ├─ css/
   │  ├─ base.css
   │  ├─ layout.css
   │  ├─ components.css
   │  └─ pages.css
   └─ js/
      ├─ core/        (config, icons, utils, auth, store, seed, router)
      ├─ components/  (layout, modal, toast, app-form, reminder-form, charts)
      └─ pages/       (dashboard, applications, application-detail, tracker, calendar, analytics, profile, login, register)
```

## Menjalankan Secara Lokal
Buka `index.html` di browser atau jalankan dengan static server (misalnya Live Server di VS Code). Konfigurasi Supabase ada di `assets/js/core/config.js`.
