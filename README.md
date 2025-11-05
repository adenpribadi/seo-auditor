# **🔍 SEO Auditor Tool (Node.js, Puppeteer, & Lighthouse)**

Aplikasi *web* berbasis Node.js untuk menganalisis dan menghasilkan laporan cepat mengenai performa teknis SEO, kecepatan, aksesibilitas, dan *best practices* dari sebuah URL menggunakan alat audit standar industri **Google Lighthouse**.

Laporan audit disajikan dalam antarmuka web yang rapi (EJS/Bootstrap), lengkap dengan data *on-page* dan *screenshot* halaman di perangkat desktop serta mobile.

## **✨ Fitur Utama**

* **Audit Komprehensif:** Menjalankan 4 kategori audit utama dari Lighthouse: Performance, Accessibility, Best Practices, dan SEO.  
* **🛡️ Audit Keamanan (Baru):** Pemeriksaan otomatis status header keamanan HTTP penting (HSTS, X-Frame-Options, CSP, dll.).  
* **🔎 SERP Rank Checker (Baru):** Mendeteksi dan menampilkan posisi domain di hasil pencarian Google untuk kata kunci tertentu menggunakan **SerpAPI** (menggantikan *scraping* manual).  
* **Analisis On-Page:** Ekstraksi metrik penting seperti **Title Tag**, **Meta Description**, jumlah tag \<h1\>, gambar tanpa atribut alt, dan status tag Canonical.  
* **Visualisasi Responsif:** Mengambil *screenshot* terpisah untuk tampilan Desktop dan Mobile menggunakan Puppeteer, membantu visualisasi pengalaman pengguna.  
* **Detail Audit:** Menyajikan daftar lengkap audit Lighthouse yang lulus dan gagal dalam format akordeon yang mudah diakses.  
* **Teknologi:** Dibangun menggunakan Express.js, Puppeteer, Lighthouse, **SerpAPI**, dan EJS.

## **🛡️ Detail Fitur Baru**

### **1\. 🛡️ Security Audit (HTTP Header Checker)**

Fitur ini menambahkan pemeriksaan keamanan dasar dengan memverifikasi keberadaan header HTTP yang vital untuk perlindungan pengguna dan aplikasi.

**Pemeriksaan meliputi:**

* Strict-Transport-Security (HSTS)  
* X-XSS-Protection  
* Content-Security-Policy  
* X-Frame-Options  
* Referrer-Policy  
* X-Content-Type-Options  
* Status Code & Redirect Count

Visualisasi:  
Hasil disajikan di antarmuka web dalam bagian 🛡️ Security Audit dengan indikator status: ✅ Aktif / ❌ Tidak ada.

### **2\. 🔎 SERP Rank Checker (via SerpAPI)**

Fungsi *scraping* Google Search yang tidak stabil telah diganti dengan integrasi **SerpAPI** untuk mendapatkan data peringkat pencarian yang akurat, aman, dan legal.

* **Fungsi:** Mendeteksi posisi peringkat (misalnya: Posisi 1\) untuk domain yang diaudit berdasarkan daftar kata kunci yang dikonfigurasi.  
* **Contoh Keluaran:** Posisi \[X\] untuk keywords: 'Contoh Kata Kunci Penting'  
* **Kebutuhan Konfigurasi:** Wajib menggunakan SERP\_API\_KEY yang disimpan dalam file **.env** untuk menjaga kerahasiaan.

## **⚙️ Persyaratan Sistem**

Pastikan sistem Anda memiliki:

1. **Node.js** (Versi LTS disarankan).  
2. **npm** (Node Package Manager) atau **Yarn**.  
3. Koneksi internet yang stabil untuk menjalankan audit eksternal.  
4. **Kunci API SerpAPI** untuk fitur **SERP Rank Checker**.  
5. **File .env** di *root* proyek untuk menyimpan kunci API tersebut.

## **🛠️ Instalasi dan Pengaturan**

### **1\. Kloning Repositori**

Jika Anda belum mengloning repositori ini, gunakan perintah berikut:
```bash
git clone https://github.com/adenpribadi/seo-auditor  
cd seo-auditor
```

### **2\. Instalasi Dependensi**

Di dalam direktori proyek, instal semua paket yang diperlukan:
```bash
npm install
```
*(Paket yang diinstal meliputi express, lighthouse, puppeteer, axios, cheerio, **serpapi**, dll.)*

### **2.5. Konfigurasi Lingkungan (untuk SerpAPI)**

Buat file baru bernama **.env** di direktori *root* seo-auditor/ dan tambahkan kunci API Anda:
```bash
SERP_API_KEY="KEY_ANDA_DI_SINI"
```
### **3\. Struktur Proyek (Diperbarui)**

Struktur inti proyek Anda seharusnya terlihat seperti ini:

seo-auditor/  
├── audit.js \# Logika utama: Menjalankan Lighthouse, mengambil screenshot, dan menjalankan audit keamanan.  
├── server.js \# Backend: Server Express dan routing API. Termasuk integrasi SerpAPI.  
├── package.json \# Daftar dependensi dan metadata proyek.  
├── .env \# File konfigurasi untuk menyimpan kunci API (misalnya: SerpAPI Key).  
├── .gitignore  
├── reports/ \# Folder untuk menyimpan screenshot audit. (Dibuat otomatis)  
└── views/  
└── index.ejs \# Frontend: Template HTML untuk input dan menampilkan laporan.

## **▶️ Cara Menjalankan**

Luncurkan aplikasi server menggunakan Node.js:
```bash
node server.js
```
Server akan mulai berjalan, biasanya di port 3000:

🚀 Server listening on http://localhost:3000

Buka *browser* Anda dan akses: http://localhost:3000

## **📊 Penggunaan Aplikasi (Diperbarui)**

1. Pada halaman utama, masukkan URL lengkap (termasuk https://) yang ingin Anda audit ke dalam kolom input.  
2. Klik tombol **"🚀 Jalankan Audit"**.  
3. Aplikasi akan menampilkan *loader* dan mengirimkan permintaan ke endpoint /audit.  
4. Setelah selesai (membutuhkan waktu sekitar 20-60 detik tergantung kecepatan Lighthouse):  
   * Anda akan melihat ringkasan skor Lighthouse.  
   * Data On-Page (Title, H1s, Meta Description) akan ditampilkan.  
   * Empat bagian akordeon (Performance, Accessibility, Best Practices, SEO) akan terbuka, berisi detail audit Lighthouse.  
   * **Bagian baru 🛡️ Security Audit akan muncul di bawah ringkasan skor.**  
   * **Hasil 🔎 SERP Rank Checker akan ditampilkan untuk *keywords* yang telah dikonfigurasi.**  
   * Dua *screenshot* (Desktop dan Mobile) akan muncul di bagian bawah laporan.

## **📝 Detail Kode (Diperbarui)**

| File | Deskripsi |
| :---- | :---- |
| server.js | Mengatur server Express dan routing. Menggunakan audit.js untuk menjalankan audit dan menyajikan laporan. **Melakukan panggilan ke SerpAPI untuk pengecekan SERP Rank.** |
| audit.js | Berisi fungsi runAudit yang mengorkestrasi: fetchHtml (dengan Cheerio), runLighthouse (dengan ChromeLauncher), takeScreenshots (dengan Puppeteer), **dan checkSecurityHeaders (dengan Axios).** Ini juga bertanggung jawab untuk mengekstrak detail audit. |
| index.ejs | Template *frontend*. Menggunakan EJS, Bootstrap 5, dan JavaScript klien untuk memanggil /audit API dan me-*render* hasilnya secara dinamis, termasuk logika *looping* untuk 4 akordeon detail **ditambah bagian baru untuk Security Audit dan SERP Rank.** |
| **.env** | **Menyimpan variabel lingkungan dan kunci API rahasia, terutama SERP\_API\_KEY.** |

## **🤝 Kontribusi**

Kontribusi disambut baik\! Silakan ajukan *bug report* atau *pull request* melalui repositori GitHub ini.

## **📄 Lisensi**

Proyek ini dilisensikan di bawah lisensi MIT.