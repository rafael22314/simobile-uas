# SIMOBILE - Aplikasi Kasir & Inventaris Toko Makmur Jaya
UAS Gasal 2026/2027 - Hybrid Mobile Programming

---

## Tim Pengembang
* **Rafael Brilliant** (NRP: 160424058)
* **Bryan Octavius** (NRP: 160424064)
* **Vuai Arlene Harianto** (NRP: 160424043)
* **Kenny Widyanto** (NRP: 160424038)

---

## 1. Cara Instalasi Project Frontend (Ionic Angular)

1. **Hapus folder cache `.angular`** (opsional, mencegah error cache antar-mesin):
   ```powershell
   Remove-Item -Recurse -Force .angular -ErrorAction SilentlyContinue
   ```
2. **Install dependensi:**
   ```bash
   npm install --force
   ```
3. **Dependensi tambahan yang digunakan**
   * `@capacitor/camera` & `@ionic/pwa-elements` (Camera Handling)
   * `dexie` (IndexedDB untuk Mode Offline)
   * `leaflet` & `@types/leaflet` (Peta Lokasi Cabang)
   * `@angular/service-worker` (PWA & Service Worker)

---

## 2. Cara Setup & Menjalankan Backend (PHP + MySQLi)

Project ini menggunakan REST API berbasis **PHP + MySQLi Prepared Statement** yang berada di folder `backend/`. Anda dapat menjalankannya di **hosting `ubaya.cloud`**  maupun di **XAMPP localhost**.

### Opsi A: Hosting `ubaya.fun` (Default)
1. Buka `http://ubaya.fun/phpmyadmin` (atau `http://ubaya.cloud/phpmyadmin`), login dengan akun masing-masing:
   * **Username:** `hybrid_[NRP]` (contoh: `hybrid_160424058`)
   * **Password:** `ubaya`
2. Pilih database `hybrid_[NRP]`, lalu import file `backend/simobile_db.sql`.
3. Upload seluruh isi folder `backend/` (termasuk folder `images/` dengan permission `777`) ke `/var/www/html/hybrid/[NRP]/simobile_api/` menggunakan FileZilla/WinSCP (`103.16.116.155`, port `22`).
4. Sesuaikan kredensial database pada `backend/db.php` (`$username`, `$password`, `$dbname`).
5. Pastikan URL API di `src/environments/environment.ts` dan `src/environments/environment.prod.ts` mengarah ke:
   ```ts
   apiUrl: 'https://ubaya.fun/hybrid/[NRP]/simobile_api'
   ```

### Opsi B: XAMPP Localhost (Alternatif Demo Lokal)
1. Nyalakan **Apache** dan **MySQL** di XAMPP Control Panel.
2. Buka `http://localhost/phpmyadmin`, buat database baru bernama `simobile_db`, lalu import `backend/simobile_db.sql`.
3. Salin folder `backend/` ke `C:\xampp\htdocs\simobile_api\`.
4. Edit `backend/db.php`:
   ```php
   $servername = "localhost";
   $username = "root";
   $password = "";
   $dbname = "simobile_db";
   ```
5. Ubah `apiUrl` pada `src/environments/environment.ts` dan `src/environments/environment.prod.ts` menjadi:
   ```ts
   apiUrl: 'http://localhost/simobile_api'
   ```

### Daftar Endpoint API
* `GET /products.php` — Ambil semua data produk.
* `GET /product_detail.php?id={id}` — Ambil detail 1 produk.
* `POST /new_product.php` — Tambah produk baru ke database.
* `POST /update_product.php` — Ubah data produk.
* `POST /delete_product.php` — Hapus produk.
* `POST /upload_image.php` — Upload foto base64 kamera ke folder `images/`.
* `GET /transactions.php` — Ambil riwayat transaksi dalam format **Nested JSON** (`customer` + array `items`).
* `POST /new_transaction.php` — Simpan transaksi checkout + kurangi stok otomatis.
* `GET /branches.php` — Ambil daftar lokasi cabang toko.

---

## 3. Cara Menjalankan Aplikasi & Menguji Fitur PWA / Offline

### Mode Development (`ionic serve`)
```bash
ionic serve
```
Buka `http://localhost:8100` dan gunakan *Device Toolbar* (`F12`) untuk tampilan mobile.

### Mode Production PWA (Wajib untuk uji Service Worker & Install App)
1. Build aplikasi production:
   ```bash
   npx ng build --configuration production
   ```
2. Hasil build berada di folder `www/` (sudah dilengkapi `ngsw-worker.js`, `manifest.webmanifest`, `offline.html`, dan ikon aplikasi).
3. Jalankan folder `www/` melalui web server lokal (misal `npx http-server www -p 8080` atau upload ke `pwa[NRP].ubaya.fun`).
4. **Menguji Mode Offline & Auto-Sync saat Demo:**
   * Buka aplikasi di tab **Produk** saat online (data otomatis tersimpan ke IndexedDB `SimobileDB`).
   * Buka DevTools (`F12`) -> tab **Network** -> ubah throttling menjadi **Offline**.
   * Muat ulang / buka tab **Produk**: aplikasi tetap menampilkan daftar produk terakhir dari IndexedDB beserta banner pemberitahuan Mode Offline.
   * Kembalikan Network ke **No throttling (Online)**: aplikasi otomatis melakukan sinkronisasi ulang ke server dan menampilkan pesan sukses sinkronisasi.

---

## 4. Daftar Fitur yang Berhasil Diimplementasikan

### Fitur UAS
1. **Integrasi Web Service (Week 8):** Seluruh sumber data produk, detail produk, transaksi, dan cabang dikonsumsi dari REST API PHP + MySQLi menggunakan `HttpClient` dan `Observable`.
2. **Penanganan Nested JSON (Week 8):** Endpoint `transactions.php` mengembalikan struktur JSON bersarang (1 transaksi memuat object `customer` dan array `items`), dirender dengan interface TypeScript (`Transaction`, `Customer`, `TransactionItem`) di halaman Riwayat Penjualan.
3. **CRUD Produk via API (Week 9):** Fitur tambah (`new_product.php`), ubah (`update_product.php`), dan hapus (`delete_product.php`) produk tersimpan permanen ke database MySQL dengan `URLSearchParams` dan `ChangeDetectorRef`.
4. **Local Storage (Week 10):** Preferensi tema gelap/terang (`simobile_dark_mode`) dan isi keranjang yang belum checkout (`simobile_cart`) tersimpan di `localStorage` sehingga tidak hilang saat aplikasi ditutup.
5. **Camera Handling (Week 10):** Fitur ambil/upload foto produk langsung dari kamera perangkat di halaman Tambah Barang menggunakan `@capacitor/camera` dan `@ionic/pwa-elements`, lengkap dengan penanganan jika pengguna menolak izin akses kamera.
6. **IndexedDB & Auto-Sync (Week 11):** Caching daftar produk di IndexedDB menggunakan `Dexie.js` (`SimobileDB`) agar daftar produk tetap tampil saat internet mati, disertai sinkronisasi otomatis (`window` `online` event) saat koneksi kembali.
7. **Progressive Web App / PWA (Week 12):** Dilengkapi `manifest.webmanifest`, ikon PNG lengkap (72px–512px), Splash Screen, `ngsw-config.json` (`@angular/service-worker`), serta halaman fallback offline (`/offline` dan `offline.html`).
8. **Peta Cabang dengan Leaflet (Week 14):** Menampilkan 3 lokasi cabang Toko Makmur Jaya menggunakan Leaflet dan Google Streets tile layer; setiap marker dapat diklik untuk menampilkan popup nama, alamat, dan jam operasional cabang, serta mendeteksi lokasi pengguna dengan Geolocation API.
9. **Loading Indicator & Error Handling:** Setiap pemanggilan API dilengkapi `<ion-spinner>` dan pesan error yang jelas beserta tombol coba lagi.
