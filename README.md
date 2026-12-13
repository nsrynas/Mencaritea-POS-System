# Mencaritea — Sistem Kasir (Frontend + Backend terpisah)

```
mencaritea/
├── backend/    Laravel 11/12 REST API (PHP, MySQL, Laravel Sanctum)  -> http://localhost:8000
└── frontend/   React + Vite + Tailwind (CDN)                         -> http://localhost:5173
```
`backend/` adalah **overlay**: berisi file yang ditambahkan ke proyek Laravel baru (bukan proyek Laravel lengkap).

## Prasyarat
PHP >= 8.2, Composer, MySQL/MariaDB, Node.js >= 18 + npm.

## 1. Backend
```bash
composer create-project laravel/laravel mencaritea-api
cd mencaritea-api
```
1. Buat database kosong `mencaritea` di MySQL/phpMyAdmin.
2. Edit `.env`: `DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_DATABASE=mencaritea`, `DB_USERNAME=...`, `DB_PASSWORD=...`
3. Pasang API + Sanctum (jika diminta menjalankan migrasi, jawab yes/no bebas):
   ```bash
   php artisan install:api
   ```
4. Salin **isi** folder `backend/` dari zip ini ke `mencaritea-api/`, timpa file yang sama (termasuk `app/Models/User.php` dan `routes/api.php`).
5. Migrasi + data awal, lalu jalankan:
   ```bash
   php artisan migrate --seed
   php artisan storage:link
   php artisan serve        # http://localhost:8000
   ```

## 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env     # isi VITE_API_URL bila alamat backend berbeda
npm run dev              # http://localhost:5173
```
Build produksi: `npm run build` (hasil di `frontend/dist`, upload ke hosting statis).

## 3. Login awal (segera ganti password!)
| Role | Email | Password |
|---|---|---|
| Pemilik | owner@mencaritea.test | password123 |
| Staf | staff@mencaritea.test | password123 |

Setiap kali frontend dibuka tanpa sesi login, tiga slide splash ditampilkan sebelum halaman Welcome dan Login. Setelah dilanjutkan, pengguna bisa masuk dengan akun yang dibuat pemilik.

## 4. Cara penggunaan
**Staf & pemilik — menu Kasir**
1. Klik menu minuman untuk menambah ke keranjang (menu stok 0 tidak bisa dipilih).
2. Atur jumlah (+/−) dan centang topping per item.
3. Isi nama customer (opsional), pilih metode bayar. Untuk tunai isi uang diterima; kembalian terhitung otomatis.
4. Klik **Bayar** → struk muncul → **Cetak**. Stok otomatis berkurang.

**Pemilik saja**
- **Menu**: tambah/ubah menu (nama, kategori, ukuran, harga, stok), unggah foto menu, nonaktifkan menu, kelola kategori dan topping.
- **Laporan**: pilih rentang tanggal → pendapatan, jumlah transaksi, rekap harian, 5 produk terlaris, daftar transaksi. Klik nomor invoice untuk melihat struk. **Void** membatalkan transaksi (wajib alasan) dan mengembalikan stok.
- **Pengguna**: tambah/hapus akun staf atau pemilik (tidak ada pendaftaran publik).

## 5. Daftar endpoint API (prefix `/api`, header `Authorization: Bearer <token>`)
| Method | Path | Akses |
|---|---|---|
| POST | /login | publik |
| GET | /me, POST /logout | login |
| GET | /menus, /toppings | login |
| POST | /orders, GET /orders/{id} | login |
| POST/PUT/DELETE | /menus, /menus/{id} | pemilik |
| POST/DELETE | /toppings, /toppings/{id} | pemilik |
| GET/POST/DELETE | /categories, /categories/{id} | pemilik |
| POST | /orders/{id}/void | pemilik |
| GET | /report?from=YYYY-MM-DD&to=YYYY-MM-DD | pemilik |
| GET/POST/DELETE | /users, /users/{id} | pemilik |

## 6. Integrasi FE–BE
Frontend memanggil backend lewat `frontend/src/api.js` (fetch + token Bearer dari login, disimpan di `localStorage`). Role dicek ulang di backend (`OwnerOnly`), jadi menu terlarang tetap ditolak walau URL ditembak manual. Total belanja dan stok selalu dihitung ulang di server.

## 7. Troubleshooting
- **Gagal login / "Failed to fetch"**: pastikan `php artisan serve` berjalan dan `VITE_API_URL` benar (restart `npm run dev` setelah ubah `.env`).
- **Error CORS**: jalankan `php artisan config:clear`; bila frontend dipasang di domain lain, atur `config/cors.php` (`php artisan config:publish cors`).
- **Class HasApiTokens not found**: `php artisan install:api` belum dijalankan.
- **Table doesn't exist**: jalankan `php artisan migrate --seed`.
- **Foto menu tidak tampil**: pastikan sudah menjalankan `php artisan storage:link` dari folder backend Laravel dan cek bahwa file tersimpan di `storage/app/public/menus`.
- **Setelah login selalu kembali ke login**: token kedaluwarsa/salah; hapus `localStorage` lalu login ulang.

## 8. Belum tersedia
Diskon/pajak, tutup kasir per shift, ekspor Excel, grafik, automated test.

### Foto menu
Di halaman **Menu**, pilih file foto saat menambah atau mengubah menu. Foto JPG, PNG, dan WebP hingga 5 MB didukung; foto disimpan otomatis oleh backend di `storage/app/public/menus` dan ditampilkan pada kartu menu di kasir. Untuk backend Laravel yang baru disiapkan, jalankan `php artisan storage:link` sekali dari folder `mencaritea-api` agar foto dapat diakses melalui `public/storage`.
