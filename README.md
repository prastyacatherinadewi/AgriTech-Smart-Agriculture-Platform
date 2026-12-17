# AgriTech – Smart Agriculture Platform

AgriTech adalah platform pertanian cerdas berbasis **MERN Stack** yang menggunakan MongoDB Atlas, Express.js, React.js, dan Node.js. Aplikasi ini dikembangkan dengan arsitektur Frontend dan Backend yang terintegrasi untuk mendukung pengelolaan aktivitas pertanian secara digital.

Fitur utama AgriTech meliputi manajemen lahan dan tanaman, pemantauan kondisi tanaman dan tanah, informasi cuaca, rekomendasi perawatan tanaman, marketplace pertanian, konsultasi dengan konsultan, forum komunitas, analitik, serta sistem notifikasi.

Aplikasi mendukung dua bahasa, yaitu **Bahasa Indonesia (ID)** dan **English (EN)**.

---

## 1. Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| Frontend | React.js, JavaScript, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Autentikasi | JWT dan Cookie |
| Routing | React Router |
| HTTP Client | Axios |
| Visualisasi Data | Recharts |
| Animasi | Motion |
| Informasi Cuaca | OpenWeatherMap API |

---

## 2. Fitur Aplikasi

AgriTech memiliki beberapa fitur utama:

1. **Farm Management** – Pengelolaan informasi lahan pertanian.
2. **Crop Management** – Pengelolaan data tanaman.
3. **Crop and Soil Monitoring** – Pemantauan kondisi tanaman dan tanah.
4. **Weather Updates** – Informasi cuaca dan prakiraan cuaca.
5. **Crop Care Recommendations** – Rekomendasi perawatan tanaman berdasarkan informasi kondisi pertanian.
6. **Marketplace** – Platform jual beli produk pertanian dengan mata uang Rupiah.
7. **Consultation** – Fasilitas konsultasi antara petani dan konsultan.
8. **Community Forum** – Forum diskusi dan berbagi informasi pertanian.
9. **Analytics** – Penyajian informasi dan ringkasan data pertanian.
10. **Notifications** – Pemberitahuan aktivitas dan informasi aplikasi.

### Hak Akses Pengguna

Aplikasi memiliki beberapa jenis peran pengguna:

- **Admin** – Mengelola dan memantau aktivitas platform.
- **Farmer** – Mengelola lahan, tanaman, dan aktivitas pertanian.
- **User/Buyer** – Mengakses marketplace dan aktivitas pengguna.
- **Consultant** – Memberikan layanan konsultasi kepada petani.

---

## 3. Struktur Proyek

```text
AgriTech/
├── Backend/
│   ├── config/
│   │   ├── env.js
│   │   ├── db.js
│   │   └── seed.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── i18n/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
│
├── root-dev.js
├── package.json
└── README.md
```

Keterangan:
- `Backend/` berisi REST API, konfigurasi database, model, controller, middleware, dan layanan backend.
- `Frontend/` berisi antarmuka pengguna berbasis React.
- `root-dev.js` merupakan entry point untuk menjalankan Frontend dan Backend dalam satu server pengembangan.
- `package.json` pada folder utama berisi konfigurasi dependensi dan perintah untuk menjalankan aplikasi.

---

## 4. Prasyarat Instalasi

Sebelum menjalankan aplikasi, pastikan perangkat telah memiliki:

- Node.js versi 20 LTS atau lebih baru.
- npm.
- Visual Studio Code (VS Code).
- Akun MongoDB Atlas.
- API Key OpenWeatherMap untuk mengaktifkan informasi cuaca.

Periksa instalasi Node.js dan npm melalui terminal:

```bash
node -v
npm -v
```

---

## 5. Instalasi Dependensi

Buka folder utama proyek AgriTech melalui VS Code.

Kemudian buka terminal dan jalankan:

```bash
npm install
```

Jika dependensi Backend dan Frontend belum terpasang secara terpisah, jalankan:

**Instalasi Backend:**

```bash
cd Backend
npm install --legacy-peer-deps
```

**Instalasi Frontend:**

```bash
cd ..
cd Frontend
npm install --legacy-peer-deps
```

Kembali ke folder utama proyek sebelum menjalankan aplikasi.

---

## 6. Konfigurasi Environment (.env)

Aplikasi menggunakan file `.env` untuk menyimpan konfigurasi database, autentikasi, dan layanan eksternal.

### 6.1 Konfigurasi Backend

Buat atau buka file:

```text
Backend/.env
```

Isi konfigurasi sesuai kebutuhan:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/agritech?retryWrites=true&w=majority

JWT_SECRET=ganti_dengan_string_acak_panjang_minimal_32_karakter

FRONTEND_URL=http://localhost:5173

OPENWEATHER_API_KEY=masukkan_api_key_openweathermap
```

Keterangan:

| Variabel | Fungsi |
|---|---|
| PORT | Port server Backend. |
| NODE_ENV | Menentukan lingkungan aplikasi. |
| MONGODB_URI | Connection string MongoDB Atlas. |
| JWT_SECRET | Kunci rahasia untuk autentikasi JWT. |
| FRONTEND_URL | Alamat origin Frontend untuk konfigurasi CORS. |
| OPENWEATHER_API_KEY | API Key untuk layanan OpenWeatherMap. |

**Catatan konfigurasi database:**

- Ganti `<username>`, `<password>`, dan `<cluster-url>` sesuai informasi MongoDB Atlas.
- Pastikan nama database `/agritech` tercantum pada connection string.
- Jika password mengandung karakter khusus seperti `@`, `#`, atau `:`, lakukan URL encoding.
- Jangan membagikan connection string atau kredensial database kepada orang lain.

Contoh format URI:

```text
mongodb+srv://username:password@cluster.mongodb.net/agritech?retryWrites=true&w=majority
```

### 6.2 Konfigurasi Frontend

Buat atau buka file:

```text
Frontend/.env
```

Isi dengan:

```env
VITE_API_URL=http://localhost:5000/api
```

Konfigurasi tersebut digunakan Frontend untuk mengakses REST API Backend.

---

## 7. Menghubungkan MongoDB Atlas

Langkah menghubungkan aplikasi dengan MongoDB Atlas:

1. Masuk ke [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Buat atau pilih cluster yang akan digunakan.
3. Buka menu **Database Access**.
4. Buat Database User beserta password.
5. Buka menu **Network Access**.
6. Tambahkan IP Address perangkat melalui pilihan **Add Current IP Address**.
7. Kembali ke cluster dan pilih **Connect → Drivers**.
8. Salin connection string MongoDB.
9. Masukkan connection string ke variabel `MONGODB_URI` pada file `Backend/.env`.
10. Pastikan nama database yang digunakan adalah `agritech`.

Setelah konfigurasi selesai, simpan file `.env` dan jalankan ulang aplikasi.

Database dan collection akan muncul di MongoDB Atlas setelah aplikasi berhasil membuat dan menyimpan data.

---

## 8. Konfigurasi OpenWeatherMap API

AgriTech menggunakan OpenWeatherMap API untuk menyediakan informasi cuaca.

Langkah mendapatkan API Key:

1. Buka [OpenWeatherMap](https://openweathermap.org/).
2. Daftar atau masuk ke akun.
3. Buka menu **My API Keys**.
4. Salin API Key yang tersedia.
5. Masukkan API Key ke variabel `OPENWEATHER_API_KEY` pada file `Backend/.env`.
6. Simpan konfigurasi dan restart aplikasi.

API Key digunakan pada sisi Backend agar tidak terekspos langsung melalui kode Frontend.

Jika API Key belum tersedia atau belum aktif, layanan cuaca langsung mungkin belum dapat digunakan.

---

## 9. Menjalankan Aplikasi AgriTech

AgriTech menggunakan `root-dev.js` untuk menjalankan Frontend dan Backend dalam satu server pengembangan.

**Langkah menjalankan aplikasi:**

1. Buka folder utama proyek AgriTech di VS Code.
2. Buka terminal.
3. Pastikan terminal berada di direktori utama proyek.
4. Jalankan perintah:

```bash
npm run dev
```

5. Tunggu hingga server berhasil dijalankan.
6. Buka browser dan akses alamat berikut:

**http://127.0.0.1:5000/**

**Penting:**
- Jalankan `npm run dev` dari folder utama proyek.
- Jangan menjalankan perintah tersebut dari dalam folder `Backend` atau `Frontend`.
- Frontend dan Backend telah terintegrasi melalui `root-dev.js`.
- Aplikasi dapat diakses melalui alamat `http://127.0.0.1:5000/`.

### Pemeriksaan Koneksi Database

Untuk memeriksa status koneksi database, buka:

```text
http://127.0.0.1:5000/api/health
```

Jika koneksi MongoDB Atlas berhasil, respons akan menampilkan informasi seperti berikut:

```json
{
  "status": "ok",
  "service": "agritech-backend",
  "database": "mongodb-atlas",
  "ready": true
}
```

Keterangan:
- `status: ok` menunjukkan layanan Backend berjalan normal.
- `database: mongodb-atlas` menunjukkan aplikasi menggunakan MongoDB Atlas.
- `ready: true` menunjukkan database berhasil terhubung dan siap digunakan.

---

## 10. Pemeriksaan dan Pengujian

Untuk memastikan aplikasi berjalan dengan baik, lakukan beberapa pemeriksaan:

1. Jalankan aplikasi melalui terminal.
2. Pastikan halaman utama AgriTech dapat dibuka.
3. Lakukan registrasi pengguna.
4. Uji proses login dan logout.
5. Uji pengajuan perubahan peran menjadi petani.
6. Uji fitur pengelolaan lahan dan tanaman.
7. Periksa apakah data berhasil tersimpan ke MongoDB Atlas.
8. Periksa endpoint `/api/health` untuk memastikan koneksi database.

---

## 11. Keamanan Konfigurasi

Beberapa hal yang perlu diperhatikan:

- Jangan mengunggah file `.env` ke GitHub atau repositori publik.
- Simpan password MongoDB Atlas dan JWT Secret secara aman.
- Gunakan password database yang kuat.
- Batasi akses Network Access MongoDB Atlas sesuai kebutuhan.
- Jangan menampilkan API Key OpenWeatherMap pada kode Frontend.
- Gunakan konfigurasi keamanan yang sesuai sebelum aplikasi dipublikasikan ke lingkungan produksi.

---

## 12. Standar Regional dan Bahasa

AgriTech mendukung pengelolaan informasi berdasarkan standar regional Indonesia, meliputi:

- Hierarki wilayah administratif: Provinsi, Kabupaten/Kota, Kecamatan, dan Desa/Kelurahan.
- Mata uang Rupiah (Rp).
- Format tanggal Indonesia.
- Zona waktu WIB, WITA, dan WIT.
- Pilihan bahasa antarmuka Bahasa Indonesia dan English.

---

**AgriTech – Smart Agriculture Platform**

Platform digital untuk mendukung pengelolaan pertanian yang lebih terintegrasi, informatif, dan efisien.