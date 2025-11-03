# **🔍 SEO Auditor Tool (Node.js, Puppeteer, & Lighthouse)**

Aplikasi *web* berbasis Node.js untuk menganalisis dan menghasilkan laporan cepat mengenai performa teknis SEO, kecepatan, aksesibilitas, dan *best practices* dari sebuah URL menggunakan alat audit standar industri **Google Lighthouse**.

Laporan audit disajikan dalam antarmuka web yang rapi (EJS/Bootstrap), lengkap dengan data *on-page* dan *screenshot* halaman di perangkat desktop serta mobile.

## **✨ Fitur Utama**

* **Audit Komprehensif:** Menjalankan 4 kategori audit utama dari Lighthouse: Performance, Accessibility, Best Practices, dan SEO.  
* **Analisis On-Page:** Ekstraksi metrik penting seperti **Title Tag**, **Meta Description**, jumlah tag \<h1\>, gambar tanpa atribut alt, dan status tag Canonical.  
* **Visualisasi Responsif:** Mengambil *screenshot* terpisah untuk tampilan Desktop dan Mobile menggunakan Puppeteer, membantu visualisasi pengalaman pengguna.  
* **Detail Audit:** Menyajikan daftar lengkap audit Lighthouse yang lulus dan gagal dalam format akordeon yang mudah diakses.  
* **Teknologi:** Dibangun menggunakan Express.js, Puppeteer, Lighthouse, dan EJS.

## **⚙️ Persyaratan Sistem**

Pastikan sistem Anda memiliki:

1. **Node.js** (Versi LTS disarankan).  
2. **npm** (Node Package Manager) atau **Yarn**.  
3. Koneksi internet yang stabil untuk menjalankan audit eksternal.

## **🛠️ Instalasi dan Pengaturan**

### **1\. Kloning Repositori**

Jika Anda belum mengkloning repositori ini, gunakan perintah berikut:

git clone https://github.com/adenpribadi/seo-auditor  
cd seo-auditor-nodejs

### **2\. Instalasi Dependensi**

Di dalam direktori proyek, instal semua paket yang diperlukan:

npm install

*(Paket yang diinstal meliputi express, lighthouse, puppeteer, axios, cheerio, dll.)*

### **3\. Struktur Proyek**

Struktur inti proyek Anda seharusnya terlihat seperti ini:

seo-auditor-nodejs/  
├── audit.js          \# Logika utama: Menjalankan Lighthouse dan mengambil screenshot.  
├── server.js         \# Backend: Server Express dan routing API.  
├── package.json      \# Daftar dependensi dan metadata proyek.  
├── .gitignore  
├── reports/          \# Folder untuk menyimpan screenshot audit. (Dibuat otomatis)  
└── views/  
    └── index.ejs     \# Frontend: Template HTML untuk input dan menampilkan laporan.

## **▶️ Cara Menjalankan**

Luncurkan aplikasi server menggunakan Node.js:

node server.js

Server akan mulai berjalan, biasanya di port 3000:

🚀 Server listening on http://localhost:3000

Buka *browser* Anda dan akses: http://localhost:3000

## **📊 Penggunaan Aplikasi**

1. Pada halaman utama, masukkan URL lengkap (termasuk https://) yang ingin Anda audit ke dalam kolom input.  
2. Klik tombol **"🚀 Jalankan Audit"**.  
3. Aplikasi akan menampilkan *loader* dan mengirimkan permintaan ke endpoint /audit.  
4. Setelah selesai (membutuhkan waktu sekitar 20-60 detik tergantung kecepatan Lighthouse):  
   * Anda akan melihat ringkasan skor Lighthouse.  
   * Data On-Page (Title, H1s, Meta Description) akan ditampilkan.  
   * Empat bagian akordeon (Performance, Accessibility, Best Practices, SEO) akan terbuka, berisi detail audit yang telah dilakukan.  
   * Dua *screenshot* (Desktop dan Mobile) akan muncul di bagian bawah laporan.

## **📝 Detail Kode**

| File | Deskripsi |
| :---- | :---- |
| server.js | Mengatur server Express dan routing. Menggunakan audit.js untuk menjalankan audit dan menyajikan *screenshot* yang tersimpan di /reports. |
| audit.js | Berisi fungsi runAudit yang mengorkestrasi: fetchHtml (dengan Cheerio), runLighthouse (dengan ChromeLauncher), dan takeScreenshots (dengan Puppeteer). Ini juga bertanggung jawab untuk mengekstrak detail audit Lighthouse ke format JSON yang ringkas. |
| index.ejs | Template *frontend*. Menggunakan EJS, Bootstrap 5, dan JavaScript klien untuk memanggil /audit API dan me-*render* hasilnya secara dinamis, termasuk logika *looping* untuk 4 akordeon detail. |

## **🤝 Kontribusi**

Kontribusi disambut baik\! Silakan ajukan *bug report* atau *pull request* melalui repositori GitHub ini.

## **📄 Lisensi**

Proyek ini dilisensikan di bawah lisensi MIT.