
# 🍽️ RestoQR Pro | Autonomous Dining Infrastructure

**RestoQR Pro** adalah sistem pemesanan restoran berbasis QR Code modern yang dirancang untuk mempercepat operasional, meminimalisir kesalahan manusia, dan memberikan analitik keuangan yang mendalam bagi pemilik bisnis.

> **Fast. Smart. Simple.** Didesain dengan antarmuka futuristik bertema gelap dan aksen hijau neon untuk pengalaman pengguna kelas atas.

---

## 🚀 Fitur Utama

### 1. 👤 Sisi Pelanggan (Tanpa Login)
- **Smart QR Scanner:** Mendeteksi nomor meja secara otomatis melalui pemindaian barcode.
- **Dynamic Menu:** Jelajahi menu dengan kategori (Makanan, Minuman, dll) dan fitur pencarian.
- **Smart Cart:** Perhitungan otomatis termasuk Pajak Restoran (10%).
- **Live Order Tracking:** Pantau status pesanan secara real-time (Received -> Cooking -> Ready).
- **Emergency Call:** Tombol melayang untuk memanggil pelayan langsung ke meja.

### 2. 👨‍💻 Sisi Admin / Kasir (Login Protected)
- **Live Orders Dashboard:** Notifikasi visual untuk setiap pesanan baru yang masuk.
- **Emergency Alert System:** Popup darurat di tengah layar jika ada meja yang memanggil bantuan.
- **Digital Receipt:** Cetak struk fisik yang rapi dan profesional langsung dari browser.
- **Menu Management:** Tambah, edit, hapus menu, serta kelola stok (Tersedia/Habis) dengan fitur upload gambar.

### 3. 👑 Sisi Owner (Executive Access)
- **Financial Intelligence:** Laporan pendapatan bersih dan volume penjualan secara real-time.
- **Best Seller Analytics:** Visualisasi 3 menu paling laku untuk membantu strategi stok.
- **Date Range Filter:** Pantau performa bisnis berdasarkan rentang tanggal spesifik.
- **Executive Export:** Unduh laporan penjualan lengkap ke format Excel (.xlsx).

---

## 🛠️ Tech Stack

- **Frontend:** React.js, Tailwind CSS (v4), Lucide Icons.
- **Backend:** Node.js, Express.js.
- **Database:** MySQL.
- **Utilities:** Axios (API), HTML5-QRCode (Scanner), XLSX (Excel Export).

---

## 📦 Panduan Instalasi

### 1. Prasyarat
Pastikan sudah terinstall:
- [Node.js](https://nodejs.org/)
- [XAMPP](https://www.apachefriends.org/) (untuk MySQL)

### 2. Setup Database
1. Buka **phpMyAdmin**.
2. Buat database baru bernama `restaurant_qr`.
3. Jalankan query di tab SQL:
   - Buat tabel `menus`, `orders`, `order_details`, `users`, dan `calls`.
   - Masukkan data user default:
     - Admin: `admin` / `admin123`
     - Owner: `owner` / `owner123`

### 3. Setup Backend
```bash
cd backend
npm install
node src/app.js
4. Setup Frontend
code
Bash
cd frontend
npm install
npm start
📂 Struktur Project
code
Text
restaurant-qr-system/
├── backend/
│   ├── src/
│   │   ├── config/ (Koneksi Database)
│   │   ├── routes/ (API Endpoints)
│   │   └── app.js  (Server Utama)
│   └── .env        (Konfigurasi Port & DB)
├── frontend/
│   ├── public/     (Index.html & Assets)
│   └── src/
│       ├── components/ (Layout & Sidebar)
│       ├── pages/      (Halaman Utama)
│       └── App.js      (Routing & Security)
└── README.md
🔐 Keamanan Sistem
Sistem ini menggunakan Protected Routes di sisi Frontend. Pengguna yang mencoba mengakses Dashboard Admin atau Owner tanpa login akan otomatis dialihkan ke halaman Login. Akses laporan keuangan dibatasi hanya untuk akun dengan role owner.
