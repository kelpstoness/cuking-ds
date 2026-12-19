# Dashboard dan Analisis Data Bilik Kucing

Dashboard interaktif untuk membantu pemantauan ulasan pelanggan Bilik Kucing Depok dari Google Maps. Dashboard ini merupakan implementasi **Side Quest: Dasbor untuk Memantau Bisnis** pada proyek Capstone, dan menyajikan hasil analisis data serta prediksi sentimen IndoBERT dari notebook proyek.

**Dashboard aktif:** [Buka Dashboard Pemantauan Bilik Kucing](https://dashboard-cuking.vercel.app/)

## Daftar Isi

1. [Latar Belakang dan Tujuan](#latar-belakang-dan-tujuan)
2. [Keterkaitan dengan Quest](#keterkaitan-dengan-quest)
3. [Sumber Data dan Alur Model](#sumber-data-dan-alur-model)
   - [Analisis Data Adopsi dan Pencocokan](#analisis-data-adopsi-dan-pencocokan)
4. [Hasil Evaluasi Model](#hasil-evaluasi-model)
5. [Fitur Dashboard](#fitur-dashboard)
6. [Batasan dan Interpretasi](#batasan-dan-interpretasi)
7. [Struktur Folder](#struktur-folder)
8. [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
9. [Publikasi di Vercel](#publikasi-di-vercel)
10. [Bukti Main Quest dan Side Quest](#bukti-main-quest-dan-side-quest)

## 1. Latar Belakang dan Tujuan

Ulasan pelanggan berisi masukan tentang pengalaman berkunjung, sementara rating dan volume ulasan memberikan gambaran umum tentang persepsi pelanggan. Dashboard ini merangkum informasi tersebut agar tim Bilik Kucing dapat meninjau rating, tren ulasan, dan hasil klasifikasi sentimen dalam satu tampilan.

Analisis sentimen dilakukan terhadap teks ulasan menggunakan IndoBERT. Rating Google Maps ditampilkan sebagai indikator bisnis, tetapi tidak digunakan sebagai fitur maupun label untuk mengukur performa model pada ulasan target.

## 2. Keterkaitan dengan Quest

Dashboard ini mendukung hasil **Main Quest Data Science** dan **Main Quest Model Prediksi** dengan menyajikan ringkasan ulasan serta hasil prediksi model. Fokus dokumentasi ini adalah Side Quest **Dasbor untuk Memantau Bisnis**.

| Kriteria sidequest | Status | Implementasi |
| --- | :---: | --- |
| Mengembangkan dashboard interaktif menggunakan Streamlit atau teknologi visualisasi lain yang sesuai | Selesai | Dashboard web interaktif dibuat dengan HTML, CSS, dan JavaScript. |
| Menampilkan indikator bisnis dan filter yang relevan | Selesai | Tersedia metrik ulasan, rating, sentimen, tren bulanan, pencarian, serta filter. |
| Menggunakan data primer atau data publik yang relevan dengan karakteristik bisnis | Selesai | Menggunakan ulasan publik Google Maps untuk Bilik Kucing Depok. |
| Menjamin pembaruan data melalui unggahan file atau koneksi sumber data | Belum | Dashboard saat ini menggunakan snapshot data statis dan belum memiliki mekanisme pembaruan. |
| Mengintegrasikan dashboard ke aplikasi web bersama tim Full-Stack | Belum | Dashboard dipublikasikan terpisah sebagai situs statis. |

Penggunaan HTML, CSS, dan JavaScript memenuhi pilihan “teknologi visualisasi lain yang sesuai”; implementasi ini bukan aplikasi Streamlit.

## 3. Sumber Data dan Alur Model

### Data ulasan untuk dashboard

Data target berasal dari ekspor ulasan Google Maps Bilik Kucing Depok yang diperoleh melalui Outscraper. Snapshot yang digunakan berisi **303 ulasan**:

| Ringkasan data | Jumlah |
| --- | ---: |
| Seluruh ulasan | 303 |
| Rating rata-rata | 4,68 / 5 |
| Ulasan dengan teks | 210 |
| Ulasan tanpa teks | 93 |
| Prediksi positif | 187 |
| Prediksi negatif | 23 |
| Ulasan yang memiliki foto | 132 |
| Tautan foto | 901 |

Rating dari seluruh ulasan dapat digunakan untuk ringkasan bisnis. Hanya ulasan yang memiliki teks yang dapat diproses oleh model sentimen.

Setiap entri di `reviews-data.js` memuat nama tampilan reviewer (`author`), rating (`rating`), tanggal (`date`), teks (`text`), label dan confidence model (`sentiment`, `confidence`), status pemrosesan (`status`), serta daftar tautan foto (`photos`). Ulasan tanpa teks tetap disimpan dengan status `tidak_diprediksi_tanpa_teks`.

### Training dan inferensi

Notebook proyek [Sentimen_Bilik_Kucing.ipynb](Sentimen_Bilik_Kucing.ipynb) mengikuti tahapan CRISP-DM. Data berlabel pada `train_id_en.csv` digunakan untuk melatih dan mengevaluasi dua pendekatan. Sumber data training tersebut adalah [Open Data.csv dari Jakarta Restaurant Sentiment Data](https://github.com/Sleepy-Natto/jakarta-restaurant-sentiment-data/blob/main/Open%20Data.csv) dan [data_train_full.tsv dari Dataset Prosa](https://www.kaggle.com/datasets/ilhamfp31/dataset-prosa?resource=download&select=data_train_full.tsv). Label pada data training diperiksa terhadap rating (`stars`), tetapi rating bukan fitur input model:

1. **TF-IDF + Logistic Regression** sebagai baseline pembanding.
2. **IndoBERT** (`indobenchmark/indobert-base-p1`) yang di-fine-tune untuk klasifikasi teks positif dan negatif.

Data ulasan Google Maps tidak dicampurkan ke dalam data training atau validation. Setelah pemilihan model, IndoBERT digunakan untuk inferensi pada 210 ulasan Google Maps yang memiliki teks. Rating target tidak dijadikan label sentimen.

```text
train_id_en.csv
    -> pembersihan dan deduplikasi data berlabel
    -> split train/validation 80:20 secara stratified
    -> perbandingan TF-IDF + Logistic Regression dengan IndoBERT
    -> pemilihan IndoBERT berdasarkan hasil validation

Ekspor ulasan Google Maps
    -> inferensi IndoBERT untuk ulasan yang memiliki teks
    -> ekspor prediksi dan confidence
    -> reviews-data.js
    -> dashboard interaktif
```

Dashboard menampilkan prediksi yang telah dihitung sebelumnya; model IndoBERT tidak dijalankan di browser.

### Analisis Data Adopsi dan Pencocokan

Notebook [BilikKucing.ipynb](Data%20Analisis/BilikKucing.ipynb) menganalisis respons formulir calon adopter dan profil empat kucing yang tersedia untuk adopsi. Analisis mengikuti alur pemahaman bisnis, pembersihan data, eksplorasi, pemeriksaan konsistensi, dan rekomendasi bagi pengelola serta tim AI dan Full-Stack. Notebook ini melengkapi analisis ulasan dan prediksi sentimen; notebook ini bukan evaluasi akurasi model rekomendasi.

Data pendukung mengenai calon adopter, kucing, dan pencocokan tersedia di [Spreadsheet Data Adopsi dan Pencocokan](https://docs.google.com/spreadsheets/d/1xTqSfPbIId4OpeS9uryZnambm2HaEd9rmxjVh7M-3Wg/edit?gid=1191664133#gid=1191664133).

Formulir berisi 226 baris dan menghasilkan 220 pendaftar unik serta 223 pasangan pendaftar-kucing setelah pembersihan. Beberapa temuan deskriptif:

- Minat terkonsentrasi pada Dipsy, Merry, dan Alien (49,8% pilihan), sementara 32,3% pilihan mengarah ke empat kucing open adopt yang dianalisis.
- Sebanyak 65,0% pendaftar belum memiliki kucing; alasan yang sering disebut adalah mencari pendamping (52,3%), dan karakter manja paling banyak dicari (59,1%).
- Kebutuhan verifikasi admin diperkirakan mencakup 23,2%-27,3% pendaftar, bergantung pada definisi yang digunakan.
- Komposisi dataset adopter simulasi berbeda dari pendaftar nyata, sehingga hasil dari data simulasi tidak mewakili profil pendaftar operasional.

Hasil ini hanya menggambarkan orang yang mendaftar, bukan seluruh pengunjung atau keberhasilan adopsi. Tidak tersedia label kecocokan maupun hasil adopsi untuk mengukur kualitas sistem rekomendasi. Preferensi gender dan usia diturunkan dari teks bebas dan jarang disebut, sehingga hasilnya merupakan batas bawah. Rekomendasi notebook antara lain memperjelas informasi kucing dan pilihan pada formulir, serta mengumpulkan preferensi secara eksplisit.

## 4. Hasil Evaluasi Model

Evaluasi berikut berasal dari **validation split internal `train_id_en.csv`**, bukan dari ulasan Google Maps Bilik Kucing.

| Model | Accuracy | Macro-F1 |
| --- | ---: | ---: |
| TF-IDF + Logistic Regression | 0,9204 | 0,8344 |
| IndoBERT fine-tuned | 0,9479 | 0,8728 |

IndoBERT dipilih untuk inferensi karena memperoleh Macro-F1 lebih tinggi pada validation. Ulasan Google Maps belum memiliki label sentimen hasil anotasi manual, sehingga metrik tersebut tidak dapat dianggap sebagai ukuran performa model pada data target.

## 5. Fitur Dashboard

- Ringkasan jumlah ulasan, rating rata-rata, sentimen positif, dan jumlah ulasan yang diklasifikasikan.
- Grafik distribusi sentimen dan tren sentimen per bulan.
- Distribusi rating bintang Google Maps.
- Galeri foto yang tersedia pada data ekspor.
- Daftar ulasan dengan pencarian teks, filter sentimen dan tahun, serta pagination.
- Tampilan responsif untuk layar desktop dan ponsel.

## 6. Batasan dan Interpretasi

- Data bersifat **snapshot** dari ekspor Outscraper. Dashboard tidak mengambil ulasan baru secara otomatis dan belum terhubung ke Google Maps API.
- Sebanyak 93 ulasan tanpa teks tetap dihitung pada metrik ulasan dan rating, tetapi tidak dapat diklasifikasikan berdasarkan teks.
- Label sentimen dan confidence merupakan keluaran model, bukan penilaian kebenaran. Confidence tidak dikalibrasi sebagai probabilitas kepastian.
- Data training berbeda domain dari ulasan target Bilik Kucing; pergeseran domain dapat memengaruhi hasil. Tinjau ulasan dan prediksi secara manual sebelum menggunakannya sebagai dasar keputusan bisnis.
- Ulasan dan tautan foto disimpan di `reviews-data.js` agar dashboard statis dapat menampilkannya. Konten tersebut dapat diakses oleh pengunjung situs publik.
- Folder ini menyertakan `train_id_en.csv` dan `Outscraper-20261217095216s82a7_indobert_predictions.csv`. CSV mentah yang dibaca notebook (`Outscraper-20261217095216s82a7.csv`) tidak disertakan, sehingga reproduksi inferensi memerlukan file sumber tersebut.
- Notebook menyertakan output tersimpan untuk meninjau analisis dan hasil tanpa menjalankan ulang. Output juga memuat sebagian data ulasan, sehingga isinya dapat dilihat oleh pengunjung repository publik.
- CSV prediksi berisi data ulasan dan hasil klasifikasi, sehingga dapat diakses jika repository atau situs dipublikasikan.

## 7. Struktur Folder

```text
Dashboard-Sentimen/
├── index.html
├── styles.css
├── app.js
├── reviews-data.js
├── Sentimen_Bilik_Kucing.ipynb
├── Data Analisis/
│   └── BilikKucing.ipynb
├── Outscraper-20261217095216s82a7_indobert_predictions.csv
├── train_id_en.csv
├── LOGO/
│   └── logo ig white.png
├── ILLUSTRATIONS/
│   ├── Blob 1.png
│   ├── Cloud 1.png
│   ├── Dusty 1 - Copy.png
│   └── Dusty 2 - Copy.png
└── README.md
```

## 8. Menjalankan Secara Lokal

Dashboard tidak memerlukan instalasi paket. Buka `index.html` di browser, atau jalankan server statis sederhana dari folder ini:

```powershell
python -m http.server 8000
```

Kemudian buka `http://localhost:8000`.

### Notebook dan output eksperimen

Notebook [Sentimen_Bilik_Kucing.ipynb](Sentimen_Bilik_Kucing.ipynb) menyimpan output analisis, grafik, evaluasi, dan inferensi sebagai bukti hasil eksperimen. Output tersebut dapat ditinjau langsung di GitHub tanpa menjalankan ulang notebook. Dashboard juga tidak memerlukan notebook untuk berjalan.

Untuk mereproduksi eksperimen, gunakan `train_id_en.csv` dan sediakan CSV mentah `Outscraper-20261217095216s82a7.csv` yang tidak disertakan di folder ini. Sesuaikan direktori data pada cell setup dengan lokasi file. Setup notebook saat ini menggunakan lingkungan Google Colab asal.

Notebook analisis adopter [BilikKucing.ipynb](Data%20Analisis/BilikKucing.ipynb) juga menggunakan lingkungan Google Colab. Untuk menjalankannya ulang, siapkan file sumber formulir adopter dan profil kucing yang digunakan notebook; file sumber tersebut tidak disertakan di repository. Notebook menghasilkan berkas teranonimkan untuk penggunaan tim internal. Jangan mengunggah data sumber atau berkas serah-terima berisi data pendaftar ke repository publik.

## 9. Publikasi di Vercel

Dashboard ini merupakan situs statis HTML, CSS, dan JavaScript. Tidak memerlukan backend, framework, atau proses build.

1. Push repository proyek ke GitHub.
2. Masuk ke Vercel, pilih **Add New → Project**, lalu impor repository GitHub tersebut.
3. Pada konfigurasi proyek, atur **Root Directory** ke `dashboard/Dashboard-Sentimen` jika repository berisi folder proyek lengkap. Jika isi folder `Dashboard-Sentimen` sudah berada langsung di root repository, gunakan `.`.
4. Pilih **Other** sebagai framework preset. Aktifkan **Override** pada Build Command dan biarkan kolomnya kosong agar Vercel melewati proses build. Karena folder ini tidak memiliki direktori `public`, Output Directory default-nya adalah root (`.`), yaitu folder yang berisi `index.html`.
5. Pilih **Deploy**. Setelah deployment pertama selesai, Vercel menampilkan URL situs. Commit berikutnya ke branch yang terhubung akan memicu deployment baru.

Vercel harus menerima folder yang berisi `index.html`, `styles.css`, `app.js`, `reviews-data.js`, serta folder aset `LOGO` dan `ILLUSTRATIONS`. Tinjau kembali konten `reviews-data.js`, CSV prediksi, dan output notebook sebelum publikasi karena isinya dapat diakses melalui repository publik.

## 10. Bukti Main Quest dan Side Quest

| Area quest | Bukti dalam proyek |
| --- | --- |
| Main Quest Data Science | [Sentimen_Bilik_Kucing.ipynb](Sentimen_Bilik_Kucing.ipynb) mendokumentasikan analisis ulasan Google Maps; [BilikKucing.ipynb](Data%20Analisis/BilikKucing.ipynb) mendokumentasikan analisis profil dan minat calon adopter serta pemeriksaan data. |
| Main Quest Model Prediksi | Notebook yang sama membandingkan TF-IDF + Logistic Regression dengan IndoBERT pada validation split. Hasil dan batas interpretasinya dirangkum pada bagian [Hasil Evaluasi Model](#hasil-evaluasi-model). |
| Side Quest: Dasbor untuk Memantau Bisnis | [index.html](index.html), [app.js](app.js), dan [styles.css](styles.css) membentuk dashboard interaktif dengan indikator bisnis, grafik, pencarian, serta filter. |
| Data dan hasil inferensi | [reviews-data.js](reviews-data.js) berisi snapshot ulasan Google Maps dan keluaran prediksi IndoBERT yang digunakan dashboard. |
| Pembaruan data otomatis dan integrasi Full-Stack | Belum diimplementasikan pada versi ini; statusnya dijelaskan pada [Keterkaitan dengan Quest](#keterkaitan-dengan-quest). |
