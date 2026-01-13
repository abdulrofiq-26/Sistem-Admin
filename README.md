# Admin Page App

## Cara Menjalankan Project

Ikuti langkah-langkah berikut untuk menjalankan aplikasi ini di komputer Anda.

### 1. Prasyarat
Pastikan Anda sudah menginstall:
- [Node.js](https://nodejs.org/)
- [MySQL](https://www.mysql.com/)

### 2. Install Dependencies
Buka terminal di dalam folder project ini dan jalankan perintah:

```bash
npm install
```

### 3. Setup Database
Anda perlu membuat database dan tabel yang diperlukan. Gunakan file `database.sql` yang sudah disediakan.

Jika Anda menggunakan command line MySQL:
```bash
mysql -u root -p < database.sql
```
Atau import file `database.sql` menggunakan tools seperti PHPMyAdmin atau MySQL Workbench.

### 4. Konfigurasi Database
Buka file `app.js` dan cari bagian konfigurasi database (sekitar baris 19). Sesuaikan `user` dan `password` dengan konfigurasi MySQL di komputer Anda.

```javascript
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root', // Ganti dengan username MySQL Anda
    password: 'PasswordBaruAnda', // Ganti dengan password MySQL Anda
    database: 'admin_shop_db',
    // ...
});
```

### 5. Jalankan Aplikasi
Jalankan aplikasi dengan perintah:

```bash
npm start
```

### 6. Buka di Browser
Buka browser dan akses alamat:
[http://localhost:3000](http://localhost:3000)
