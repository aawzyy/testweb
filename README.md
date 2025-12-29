🚀 Fullstack Employee Attendance System

Aplikasi Absensi Karyawan & HRIS Monitoring yang dibangun dengan arsitektur Microservices (Event-Driven) dan Real-time Notification.

Project ini dibuat untuk memenuhi persyaratan Skill Test Fullstack Developer.

🛠 Tech Stack

Backend

Framework: NestJS (Node.js)

Database: MySQL (TypeORM)

Auth: JWT (JSON Web Token) & Bcrypt

Microservices: RabbitMQ (via CloudAMQP Integration)

Real-time: Socket.io (WebSocket)

Frontend

Framework: React.js (Vite)

Styling: Tailwind CSS

HTTP Client: Axios

WebSocket Client: Socket.io-client

🔥 Fitur Utama (Highlights)

1. 📡 Microservices & Event-Driven Architecture

Sesuai persyaratan soal, aplikasi ini memisahkan logic utama dan logging menggunakan RabbitMQ:

Saat karyawan melakukan update profil, Backend mengirim pesan ke Message Queue (Producer).

Service Consumer (terpisah logic) membaca pesan tersebut secara asynchronous.

Data log disimpan ke database terpisah (db_logs).

2. 🔔 Real-time Notification

Admin HRD tidak perlu refresh halaman untuk mengetahui aktivitas karyawan.

Menggunakan Socket.io, Admin akan menerima Popup Alert seketika saat ada karyawan yang mengubah datanya.

3. 👥 Fitur Karyawan (Mobile Responsive)

Absensi: Clock-In dan Clock-Out dengan validasi harian (Tidak bisa absen 2x).

Profil: Update Foto (Upload Multer), Posisi, No HP, dan Password.

Riwayat: Filter log absensi berdasarkan rentang tanggal.

4. 👮‍♂️ Fitur Admin (HRD Dashboard)

Manajemen User: Tambah karyawan baru (Create) & Edit data karyawan (Update).

Monitoring Live: Melihat daftar absensi harian seluruh karyawan secara real-time.

📦 Cara Menjalankan Aplikasi

Ikuti langkah-langkah berikut untuk menjalankan project di local machine.

Prasyarat

Node.js (v16 ke atas)

MySQL Server (XAMPP/Laragon/Docker)

Langkah 1: Setup Database

Buka aplikasi database client (phpMyAdmin / DBeaver).

Buat dua database baru:

db_employee (Untuk data user & absen)

db_logs (Untuk data logging microservice)

Import file SQL yang disertakan di root folder:

Import db_employee.sql ke database db_employee.

Import db_logs.sql ke database db_logs.

Langkah 2: Menjalankan Backend

Buka terminal di folder backend-employee:

# 1. Install dependencies
npm install

# 2. Jalankan server
npm run start:dev


Catatan: Koneksi RabbitMQ sudah dikonfigurasi menggunakan CloudAMQP (Serverless), sehingga Anda tidak perlu menginstall RabbitMQ di local laptop.

Server berjalan di: http://localhost:3000

Langkah 3: Menjalankan Frontend

Buka terminal baru di folder frontend-app:

# 1. Install dependencies
npm install

# 2. Jalankan aplikasi
npm run dev


Aplikasi berjalan di: http://localhost:5173

🔑 Akun Demo (Credentials)

Gunakan akun berikut untuk pengujian aplikasi:

Role

Email

Password

Deskripsi

Admin

admin@kantor.com

123456

Akses Dashboard HRD & Notifikasi

Karyawan

test@kantor.com

123456

Akses Absen & Profil

🧪 Skenario Pengujian (Microservices Check)

Untuk membuktikan fitur RabbitMQ dan Real-time berjalan:

Buka Browser A, login sebagai Admin (admin@kantor.com). Buka menu Dashboard.

Buka Browser B (Incognito), login sebagai Karyawan (test@kantor.com).

Di Browser Karyawan, masuk ke menu Profil, lalu ubah Posisi atau Foto, klik Simpan.

Perhatikan Browser Admin: Popup Notifikasi akan muncul otomatis tanpa refresh halaman.

Author: Fullstack Developer Candidate