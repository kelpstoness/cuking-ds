# Dashboard Pemantauan Bisnis Bilik Kucing

Dashboard interaktif untuk membantu pemantauan ulasan pelanggan Bilik Kucing Depok dari Google Maps. Dashboard ini merupakan implementasi **Side Quest: Dasbor untuk Memantau Bisnis** pada proyek Capstone, dengan ringkasan rating, ulasan, dan sentimen pelanggan.

**Dashboard aktif:** [Buka Dashboard Pemantauan Bilik Kucing](https://dashboard-cuking.vercel.app/)

## Daftar Isi

1. [Latar Belakang dan Tujuan](#latar-belakang-dan-tujuan)
2. [Keterkaitan dengan Quest](#keterkaitan-dengan-quest)
3. [Data Dashboard](#data-dashboard)
4. [Fitur Dashboard](#fitur-dashboard)
5. [Batasan dan Interpretasi](#batasan-dan-interpretasi)
6. [Berkas Utama Dashboard](#berkas-utama-dashboard)
7. [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
8. [Publikasi di Vercel](#publikasi-di-vercel)

## 1. Latar Belakang dan Tujuan

Ulasan pelanggan berisi masukan tentang pengalaman berkunjung, sementara rating dan volume ulasan memberikan gambaran umum tentang persepsi pelanggan. Dashboard ini merangkum informasi tersebut agar tim Bilik Kucing dapat meninjau rating, tren ulasan, dan hasil klasifikasi sentimen dalam satu tampilan.

Dashboard menyajikan sentimen ulasan bersama rating dan tren ulasan sebagai ringkasan pengalaman pelanggan.

## 2. Keterkaitan dengan Quest

README ini berfokus pada dashboard sebagai implementasi Side Quest **Dasbor untuk Memantau Bisnis**.

| Kriteria sidequest | Status | Implementasi |
| --- | :---: | --- |
| Mengembangkan dashboard interaktif menggunakan Streamlit atau teknologi visualisasi lain yang sesuai | Selesai | Dashboard web interaktif dibuat dengan HTML, CSS, dan JavaScript. |
| Menampilkan indikator bisnis dan filter yang relevan | Selesai | Tersedia metrik ulasan, rating, sentimen, tren bulanan, pencarian, serta filter. |
| Menggunakan data primer atau data publik yang relevan dengan karakteristik bisnis | Selesai | Menggunakan ulasan publik Google Maps untuk Bilik Kucing Depok. |
| Menjamin pembaruan data melalui unggahan file atau koneksi sumber data | Belum | Dashboard saat ini menggunakan snapshot data statis dan belum memiliki mekanisme pembaruan. |
| Mengintegrasikan dashboard ke aplikasi web bersama tim Full-Stack | Belum | Dashboard dipublikasikan terpisah sebagai situs statis. |

Penggunaan HTML, CSS, dan JavaScript memenuhi pilihan “teknologi visualisasi lain yang sesuai”; implementasi ini bukan aplikasi Streamlit.

## 3. Data Dashboard

### Data ulasan untuk dashboard

Data target berasal dari ekspor ulasan Google Maps Bilik Kucing Depok yang diperoleh melalui Outscraper. Snapshot yang digunakan berisi **303 ulasan**:

| Ringkasan data | Jumlah |
| --- | ---: |
| Seluruh ulasan | 303 |
| Rating rata-rata | 4,68 / 5 |
| Ulasan dengan teks | 210 |
| Ulasan tanpa teks | 93 |
| Ulasan dengan sentimen positif | 187 |
| Ulasan dengan sentimen negatif | 23 |
| Ulasan yang memiliki foto | 132 |
| Tautan foto | 901 |

Rating dari seluruh ulasan dapat digunakan untuk ringkasan bisnis. Label sentimen tersedia untuk ulasan yang memiliki teks.

Data `reviews-data.js` memuat nama tampilan reviewer, rating, tanggal, teks ulasan, label sentimen, status pemrosesan, dan tautan foto. Ulasan tanpa teks tetap disimpan dengan status `tidak_diprediksi_tanpa_teks`.

## 4. Fitur Dashboard

- Ringkasan jumlah ulasan, rating rata-rata, serta jumlah ulasan dengan sentimen positif dan negatif.
- Grafik distribusi sentimen dan tren sentimen per bulan.
- Distribusi rating bintang Google Maps.
- Galeri foto yang tersedia pada data ekspor.
- Daftar ulasan dengan pencarian teks, filter sentimen dan tahun, serta pagination.
- Tampilan responsif untuk layar desktop dan ponsel.

## 5. Batasan dan Interpretasi

- Data bersifat **snapshot** dari ekspor Outscraper. Dashboard tidak mengambil ulasan baru secara otomatis dan belum terhubung ke Google Maps API.
- Sebanyak 93 ulasan tanpa teks tetap dihitung pada metrik ulasan dan rating, tetapi tidak dapat diklasifikasikan berdasarkan teks.
- Label sentimen merupakan ringkasan otomatis, bukan penilaian kebenaran. Tinjau ulasan secara manual sebelum menggunakannya sebagai dasar keputusan bisnis.
- Ulasan dan tautan foto disimpan di `reviews-data.js` agar dashboard statis dapat menampilkannya. Konten tersebut dapat diakses oleh pengunjung situs publik.

## 6. Berkas Utama Dashboard

```text
Dashboard/
├── index.html
├── styles.css
├── app.js
├── reviews-data.js
├── LOGO/
├── ILLUSTRATIONS/
└── README.md
```

## 7. Menjalankan Secara Lokal

Dashboard tidak memerlukan instalasi paket. Buka `index.html` di browser, atau jalankan server statis sederhana dari folder ini:

```powershell
python -m http.server 8000
```

Kemudian buka `http://localhost:8000`.

## 8. Publikasi di Vercel

Dashboard ini merupakan situs statis HTML, CSS, dan JavaScript. Tidak memerlukan backend, framework, atau proses build.

1. Push repository proyek ke GitHub.
2. Masuk ke Vercel, pilih **Add New → Project**, lalu impor repository GitHub tersebut.
3. Pada konfigurasi proyek, atur **Root Directory** ke `Dashboard`. Jika folder proyek ini berada di dalam repository yang lebih besar, pilih path relatif lengkap yang berakhir dengan `Dashboard`.
4. Pilih **Other** sebagai framework preset. Aktifkan **Override** pada Build Command dan biarkan kolomnya kosong agar Vercel melewati proses build. Karena folder ini tidak memiliki direktori `public`, Output Directory default-nya adalah root (`.`), yaitu folder yang berisi `index.html`.
5. Pilih **Deploy**. Setelah deployment pertama selesai, Vercel menampilkan URL situs. Commit berikutnya ke branch yang terhubung akan memicu deployment baru.

Vercel harus menerima folder yang berisi `index.html`, `styles.css`, `app.js`, `reviews-data.js`, serta folder aset `LOGO` dan `ILLUSTRATIONS`. Tinjau kembali konten `reviews-data.js` sebelum publikasi karena ulasan dan tautan foto di dalamnya dapat diakses melalui repository publik.
