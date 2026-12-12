# KosKu Edisi 2 (PWA)

Aplikasi pengelola kos & kontrakan. Jalan tanpa internet setelah dibuka sekali.

## Daftar file

| File | Fungsi |
|---|---|
| `index.html` | Aplikasi utama |
| `manifest.webmanifest` | Nama, ikon, warna, mode layar penuh |
| `sw.js` | Service worker: cache app shell, fallback offline |
| `offline.html` | Halaman cadangan saat offline |
| `404.html` | Halaman error GitHub Pages |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Ikon PWA |
| `apple-touch-icon.png` | Ikon layar utama iPhone/iPad (180×180) |
| `favicon.png`, `favicon.ico` | Ikon tab browser |
| `.nojekyll` | Mencegah GitHub memproses file dengan Jekyll |
| `robots.txt` | Meminta mesin pencari tidak mengindeks |
| `generate-icons.html` | Alat pembuat ulang ikon (opsional, boleh dihapus) |

## Deploy ke GitHub Pages

1. Buat repo baru (publik) khusus KosKu, misalnya `kosku`.
2. Unggah semua file di atas ke **root** repo (Add file → Upload files). Pastikan namanya persis `index.html`.
   `.nojekyll` adalah file tersembunyi; jika sulit diunggah, buat lewat *Add file → Create new file* dengan nama `.nojekyll`.
3. Buka **Settings → Pages**. Di *Build and deployment*, pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
4. Tunggu 1–2 menit. Alamatnya: `https://USERNAME.github.io/kosku/`.
5. Buka alamat itu di HP, lalu pasang lewat menu browser (*Tambahkan ke layar utama* / *Instal aplikasi*).

Lewat git:

```bash
git init -b main
git add .
git add -f .nojekyll
git commit -m "KosKu PWA"
git remote add origin https://github.com/USERNAME/kosku.git
git push -u origin main
```

## Memperbarui aplikasi

1. Ganti `index.html` (atau file lain).
2. Ubah `VERSION` di `sw.js` (mis. `2.0.0-1` → `2.0.0-2`).
3. Commit dan push. Pengguna melihat versi baru saat membuka aplikasi untuk kedua kalinya.

## Mencoba di komputer

```bash
python3 -m http.server 8080
```

Buka `http://localhost:8080`. Service worker hanya jalan di HTTPS atau localhost. Untuk memeriksa PWA, jalankan **Lighthouse** di Chrome DevTools.

## Opsional: tangkapan layar untuk dialog pasang

Ambil dua gambar dari aplikasi: `screenshots/narrow.png` (720×1280) dan `screenshots/wide.png` (1280×720). Lalu tambahkan ini ke `manifest.webmanifest`, di bawah `icons`:

```json
"screenshots": [
  { "src": "screenshots/narrow.png", "sizes": "720x1280", "type": "image/png", "form_factor": "narrow", "label": "Beranda KosKu di HP" },
  { "src": "screenshots/wide.png", "sizes": "1280x720", "type": "image/png", "form_factor": "wide", "label": "KosKu di laptop" }
]
```

## Catatan penting

- **Data tersimpan di browser perangkat**, bukan di server. Buat cadangan rutin lewat menu cadangan di aplikasi.
- **Jangan campur** dengan halaman lain di akun GitHub yang sama: semua repo di `USERNAME.github.io` memakai penyimpanan browser yang sama. Pakai repo/akun khusus atau domain sendiri.
- Di iPhone, data di Safari dan di ikon layar utama tersimpan terpisah. Pasang dulu, baru isi data.
- Situs ini ditandai `noindex`. `robots.txt` hanya berlaku efektif di domain sendiri.
