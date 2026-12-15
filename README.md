# Akbar Lahi Car Wash — Sistem Informasi Berbasis Website

Website statis untuk demonstrasi sistem informasi pencatatan kendaraan keluar-masuk dan transaksi pada UMKM Akbar Lahi Car Wash.

## Fitur

### Halaman publik
- Landing page responsif: hero, informasi usaha, layanan, pembaruan, dan contoh testimoni.
- Data layanan dan informasi dapat diperbarui dari panel admin dan ditampilkan di halaman publik.
- Navigasi mobile dan animasi dekoratif ringan dengan fallback SVG/CSS.

### Panel pengelola
- Login demonstrasi.
- Ringkasan jumlah kendaraan, kendaraan dalam proses, transaksi dan pendapatan hari ini.
- CRUD pencatatan kendaraan: plat nomor, pelanggan, jenis kendaraan, layanan, waktu masuk, status dan waktu keluar.
- Pencatatan kendaraan keluar dapat sekaligus membuat transaksi pembayaran.
- CRUD transaksi, jenis layanan/tarif, dan informasi/blog.
- Metode pembayaran: Tunai, QRIS, dan Transfer.
- Data demo disimpan di `localStorage` browser.

## Akun demonstrasi

- Username: `admin`
- Password: `admin123`

**Penting:** login ini hanya gerbang demonstrasi sisi browser. Data `localStorage` dan `sessionStorage` dapat dilihat atau diubah pengguna, sehingga bukan autentikasi aman. Jangan gunakan untuk data pelanggan atau transaksi produksi. Implementasi nyata memerlukan backend, database, validasi server, autentikasi dan otorisasi yang aman, serta pencadangan data.

## Struktur proyek

```text
akbar-lahi-car-wash/
├── index.html
├── admin.html
├── css/
│   └── style.css
├── js/
│   ├── admin.js
│   ├── motion.js
│   └── public.js
├── vercel.json
├── netlify.toml
├── .nojekyll
└── README.md
```

## Menjalankan secara lokal

1. Ekstrak ZIP.
2. Buka `index.html` langsung di browser, atau jalankan static server dari folder proyek, misalnya:
   - Python: `python -m http.server 8000`
   - Buka `http://localhost:8000`
3. Panel pengelola dapat dibuka melalui tombol **Masuk Admin** atau file `admin.html`.

Tidak membutuhkan npm, package manager, build step, maupun database. Three.js dimuat dari CDN untuk efek dekoratif WebGL opsional; jika CDN/WebGL tidak tersedia, ilustrasi SVG/CSS tetap tampil dan fungsi website tetap berjalan. WebGPU belum menjadi ketergantungan aplikasi; efek grafis menggunakan jalur WebGL saat tersedia.

## Penyimpanan dan reset data demo

Data tersimpan di browser yang sedang digunakan. Data tidak otomatis tersinkron antarperangkat/browser dan dapat hilang jika penyimpanan browser dibersihkan. Untuk mengulang demo, hapus data situs (localStorage) untuk origin website ini melalui pengaturan browser.

## Deployment

### Vercel
1. Masuk ke Vercel dan pilih **Add New → Project**.
2. Impor repository GitHub yang berisi seluruh isi folder proyek, atau unggah folder proyek.
3. Framework Preset: **Other**.
4. Build Command: kosongkan / tidak digunakan.
5. Output Directory: `.` (root proyek).
6. Deploy. `vercel.json` sudah menyertakan `cleanUrls`.

### Netlify
1. Masuk ke Netlify.
2. Pilih **Add new site → Import an existing project** dan hubungkan repository GitHub, atau drag & drop folder hasil ekstrak ke area deploy Netlify.
3. Build command: kosongkan.
4. Publish directory: `.`.
5. Deploy. `netlify.toml` berisi konfigurasi publish dan header keamanan dasar.

### GitHub Pages
1. Buat repository GitHub baru.
2. Unggah seluruh isi folder proyek ke root repository (pastikan `index.html` berada di root).
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu proses deployment selesai. Buka alamat Pages yang ditampilkan GitHub.
7. File `.nojekyll` dan seluruh asset dengan path relatif disertakan agar kompatibel dengan project site `username.github.io/nama-repo/`.

## Catatan pengembangan lanjutan

Untuk penggunaan operasional sebenarnya, tambahkan backend/API dan database relasional (misalnya MySQL), autentikasi server, pembatasan akses berdasarkan peran, validasi input, audit log, backup, serta mekanisme ekspor laporan. Konfigurasi hosting statis pada paket ini hanya menyajikan frontend.
