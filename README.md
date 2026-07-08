# NEXORA — Versi Static untuk Vercel (Paling Mudah Deploy)

Versi ini **cuma `index.html` + CSS + JS biasa**, tanpa server, tanpa
database, tanpa Redis, tanpa Blob. Karena itu, deploy ke Vercel jadi
**zero-config** — Vercel otomatis mengenali ini sebagai situs statis dan
langsung jalan, tanpa perlu setting apa pun.

Ini kebalikan dari versi `nexora-vercel` (yang pakai Express + Redis + Blob).
Trade-off-nya sudah saya jelaskan di bawah — pilih sesuai kebutuhan.

---

## 1. Struktur Folder (sengaja simpel)

```
nexora-vercel-static/
├── index.html       # Satu-satunya halaman — semua tampilan (gate, login, dashboard) ada di sini
├── vercel.json        # Config minimal (opsional, boleh dihapus juga tetap jalan)
├── css/
│   └── style.css
└── js/
    └── app.js         # Semua logic: auth, upload, merge (JSZip), report (jsPDF)
```

---

## 2. Cara Deploy ke Vercel (3 langkah, tanpa env var apa pun)

### Cara A — Lewat GitHub (paling umum)
```bash
cd nexora-vercel-static
git init
git add .
git commit -m "NEXORA static version"
```
Push ke repo GitHub baru, lalu di **vercel.com** → **Add New → Project** →
import repo tadi → **Deploy**. Selesai — Vercel otomatis mendeteksi ini
sebagai static site, tidak perlu pilih Framework Preset apa pun (biarkan
"Other"/"No Framework Detected").

### Cara B — Vercel CLI (lebih cepat buat coba-coba)
```bash
npm install -g vercel
cd nexora-vercel-static
vercel deploy --prod
```
Ikuti prompt-nya (pilih akun, nama project), tunggu beberapa detik, dan
Vercel langsung kasih link publik.

### Cara C — Drag & drop
Buka **vercel.com/new**, ada opsi drag-and-drop folder langsung dari
browser — tinggal seret folder `nexora-vercel-static` ke sana.

Tidak ada environment variable yang perlu diisi. Tidak ada database yang
perlu disiapkan. Setelah deploy, Anda langsung dapat link seperti
`https://nexora-static-xxxx.vercel.app`.

---

## 3. Cara Pakai Setelah Online

1. Buka link Vercel Anda.
2. Masukkan kode akses: `NEXORA-TEAM-2026` (bisa diganti, lihat bagian 5).
3. Login dengan salah satu akun (password semua `12345678`):

| Email | Password |
|---|---|
| faiz@gmail.com | 12345678 |
| rizaldi@gmail.com | 12345678 |
| hilmy@gmail.com | 12345678 |
| yuda@gmail.com | 12345678 |
| gibran@gmail.com | 12345678 |
| rasya@gmail.com | 12345678 |

---

## 4. PENTING — Batasan Versi Ini (baca sebelum dipakai tim)

Karena tidak ada server/database, ada beberapa batasan dibanding versi
Express+Redis+Blob:

1. **Data TIDAK dibagi antar orang.** Semua data (project, file upload,
   aktivitas) tersimpan di `localStorage` **browser masing-masing orang**.
   Kalau Faiz upload file dari laptopnya, Rizaldi yang buka link yang sama
   dari laptop lain **tidak akan melihat** file itu — localStorage itu
   per-device, bukan per-website.
   - Ini cocok kalau NEXORA dipakai **satu orang** (misal buat dokumentasi
     pribadi / demo), atau tim yang **tidak butuh data sungguh-sungguh
     sinkron** antar anggota.
   - Kalau tim butuh semua orang lihat data yang sama, itu **wajib** pakai
     versi server (folder `nexora-vercel` yang sebelumnya, dengan Redis +
     Blob).
2. **Keamanan rendah.** Kode akses & password ada di `js/app.js` dalam
   bentuk teks biasa, bisa dilihat siapa saja lewat Dev Tools browser (F12).
3. **Kapasitas file terbatas** — localStorage browser biasanya cuma sekitar
   5–10MB total. Jangan upload file besar.
4. **Butuh internet saat pertama buka** — untuk memuat library JSZip & jsPDF
   dari CDN (dipakai fitur Merge & Download Report).

---

## 5. Mengganti Kode Akses / Password

Buka `js/app.js`, cari bagian paling atas:

```javascript
const ACCESS_KEY = "NEXORA-TEAM-2026"; // ganti sesuai kebutuhan

const USERS = [
  { email: "faiz@gmail.com", password: "12345678", name: "Faiz" },
  // ...
];
```

Edit langsung nilai-nilainya, lalu commit & push lagi (Vercel otomatis
redeploy tiap kali ada push baru ke branch yang terhubung).

---

## 6. Fitur

- Kode akses privat sebelum bisa login.
- Login dengan 6 akun hardcoded.
- Dashboard ringkasan project & aktivitas tim.
- Upload file ke project (tersimpan di localStorage browser).
- Merge — gabungkan semua file project jadi satu ZIP (JSZip).
- Download ZIP hasil merge & Download Report PDF (jsPDF).
- Reset data ke kondisi awal lewat tombol di dashboard.

---

## 7. Kapan Sebaiknya Pindah ke Versi Server (`nexora-vercel`)?

Kalau nanti tim mulai butuh:
- Semua anggota melihat project & file yang **sama persis** (bukan per-device)
- Upload file yang lebih besar dari beberapa MB
- Keamanan yang lebih serius (password tidak kelihatan di source code)

...itu tandanya sudah waktunya pindah ke versi server (Express + Upstash
Redis + Vercel Blob) yang sudah saya siapkan sebelumnya. Kabari saya kalau
sudah di titik itu, saya bantu lagi.
