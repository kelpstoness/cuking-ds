# Bilik Kucing — Dashboard dan Analisis Data

Repository ini memuat tiga luaran Data Science untuk Bilik Kucing: dashboard pemantauan ulasan, model klasifikasi sentimen ulasan beserta API inferensinya, dan analisis data calon adopter serta kucing. Masing-masing komponen dipisahkan dalam folder sendiri agar dokumentasi, data, dan cara penggunaannya mudah ditemukan.

**Dashboard aktif:** [Buka Dashboard Pemantauan Bilik Kucing](https://dashboard-cuking.vercel.app/)

## Daftar Isi

- [Latar Belakang dan Tujuan](#latar-belakang-dan-tujuan)
- [Luaran dan Akses](#luaran-dan-akses)
- [Dashboard Pemantauan Ulasan](#dashboard-pemantauan-ulasan)
- [Model Sentimen dan API](#model-sentimen-dan-api)
- [Analisis Data Adopsi dan Pencocokan](#analisis-data-adopsi-dan-pencocokan)
- [Ringkasan Evaluasi dan Batasan](#ringkasan-evaluasi-dan-batasan)
- [Sumber Data](#sumber-data)
- [Struktur Repository](#struktur-repository)
- [Menjalankan Dashboard Secara Lokal](#menjalankan-dashboard-secara-lokal)
- [Privasi dan Penggunaan Data](#privasi-dan-penggunaan-data)

## Latar Belakang dan Tujuan

Bilik Kucing adalah kafe kucing yang juga menyediakan layanan adopsi. Repository ini mendokumentasikan pekerjaan Data Science yang mendukung pemantauan ulasan dan eksplorasi data adopsi:

| Kebutuhan | Luaran | Kegunaan |
| --- | --- | --- |
| Memantau rating, ulasan, dan ringkasan sentimen pelanggan. | Dashboard web statis. | Membantu pengelola meninjau snapshot ulasan dalam satu tampilan. |
| Mengelompokkan ulasan berteks menjadi sentimen positif atau negatif. | Model IndoBERT dan API prediksi. | Menyediakan label sentimen sebagai ringkasan awal ulasan. |
| Memahami profil serta minat calon adopter dan kecocokannya dengan kucing. | Notebook analisis deskriptif. | Menyediakan temuan agregat dan masukan bagi pengelola serta tim pengembang. |

Ketiga luaran memiliki tujuan dan sumber data yang berbeda. Model sentimen pada folder `Model/` tidak sama dengan model rekomendasi adopsi; notebook `Data Analisis/` menganalisis data pendaftar dan tidak mengukur akurasi sistem rekomendasi.

## Luaran dan Akses

| Komponen | Isi | Dokumentasi atau akses |
| --- | --- | --- |
| Dashboard | Ringkasan rating, ulasan, sentimen, tren, dan foto. | [Dashboard aktif](https://dashboard-cuking.vercel.app/) · [README Dashboard](Dashboard/README.md) |
| Model sentimen | Notebook training/evaluasi, data ulasan target, hasil prediksi, dan API FastAPI. | [README Model](Model/README.md) · [Swagger API](https://artixz20-fundraise.hf.space/docs) |
| Analisis adopsi | Notebook profil dan minat pendaftar, profil empat kucing open adopt, dan rekomendasi. | [README Data Analisis](Data%20Analisis/README.md) · [Spreadsheet pendukung](https://docs.google.com/spreadsheets/d/1xTqSfPbIId4OpeS9uryZnambm2HaEd9rmxjVh7M-3Wg/edit?gid=1191664133#gid=1191664133) |

## Dashboard Pemantauan Ulasan

Dashboard berupa aplikasi statis berbasis HTML, CSS, dan JavaScript. Data ulasan serta hasil klasifikasi sudah disiapkan di `Dashboard/reviews-data.js`; dashboard tidak melatih atau menjalankan model secara langsung di browser.

### Ringkasan data yang ditampilkan

Snapshot ulasan Google Maps Bilik Kucing Depok memuat **303 ulasan**:

| Indikator | Jumlah atau nilai |
| --- | ---: |
| Seluruh ulasan | 303 |
| Rating rata-rata | 4,68 / 5 |
| Ulasan dengan teks | 210 |
| Ulasan tanpa teks | 93 |
| Ulasan dengan sentimen positif | 187 |
| Ulasan dengan sentimen negatif | 23 |
| Ulasan dengan foto | 132 |
| Tautan foto | 901 |

Rating bisnis dihitung dari seluruh ulasan. Sentimen hanya tersedia untuk ulasan yang memiliki teks.

### Fitur

- Ringkasan jumlah ulasan, rating rata-rata, dan jumlah ulasan positif atau negatif.
- Grafik distribusi sentimen dan tren ulasan bulanan.
- Distribusi rating bintang Google Maps.
- Galeri foto yang tersedia pada data ekspor.
- Pencarian ulasan, filter sentimen dan tahun, serta pagination.
- Tata letak responsif untuk desktop dan ponsel.

### Batasan dashboard

- Data merupakan snapshot ekspor Outscraper, bukan feed langsung; pembaruan otomatis dan integrasi Google Maps API belum tersedia.
- Ulasan tanpa teks tetap berkontribusi pada metrik jumlah ulasan dan rating, tetapi tidak memiliki label sentimen.
- Label sentimen adalah ringkasan otomatis, bukan penilaian kebenaran. Periksa konteks ulasan secara manual sebelum mengambil keputusan.
- Isi ulasan, nama tampilan, dan tautan foto di berkas dashboard dapat diakses melalui repository atau situs publik.

Rincian fitur dan publikasi tersedia di [README Dashboard](Dashboard/README.md).

## Model Sentimen dan API

Folder `Model/` berisi notebook eksperimen sentimen, data training, snapshot ulasan target, hasil prediksi, serta berkas layanan API. Model deployment mengklasifikasikan ulasan ke dua kelas: `negatif` dan `positif`.

### Alur data dan eksperimen

1. `train_id_en.csv` digunakan untuk melatih dan mengevaluasi dua pendekatan: TF-IDF + Logistic Regression sebagai baseline, dan IndoBERT fine-tuned.
2. Sumber data training meliputi [Open Data.csv dari Jakarta Restaurant Sentiment Data](https://github.com/Sleepy-Natto/jakarta-restaurant-sentiment-data/blob/main/Open%20Data.csv) dan [data_train_full.tsv dari Dataset Prosa](https://www.kaggle.com/datasets/ilhamfp31/dataset-prosa?resource=download&select=data_train_full.tsv).
3. Data dibagi secara stratified dengan rasio 80:20 untuk training dan validation.
4. IndoBERT dipilih untuk inferensi pada ulasan Google Maps Bilik Kucing. Ulasan target tidak digunakan sebagai data training atau validation; rating target juga tidak dijadikan label sentimen.
5. Hasil prediksi disimpan di `Model/Outscraper-20261217095216s82a7_indobert_predictions.csv` dan disiapkan untuk konsumsi dashboard.

### Evaluasi internal

Evaluasi berikut berasal dari validation split `train_id_en.csv`, bukan dari ulasan target Bilik Kucing:

| Model | Accuracy | Macro-F1 |
| --- | ---: | ---: |
| TF-IDF + Logistic Regression (word dan character n-gram) | 0,9204 | 0,8344 |
| IndoBERT fine-tuned | 0,9479 | 0,8728 |

Ulasan Google Maps belum memiliki label sentimen hasil anotasi manual. Karena itu, angka validation di atas tidak dapat dianggap sebagai ukuran performa model pada data target.

### API prediksi

API menggunakan FastAPI dan memuat `model.safetensors`, konfigurasi, dan tokenizer dari folder lokal. Bobot `model.safetensors` disimpan di [Google Drive](https://drive.google.com/file/d/1hbIMNohPPAtMD2HOQ5dsCdBVnD4Pra3a/view?usp=drive_link), bukan di repository karena batas ukuran GitHub. Layanan tercatat berjalan di Hugging Face Spaces:

| Fungsi | Endpoint |
| --- | --- |
| Dokumentasi interaktif | [Swagger `/docs`](https://artixz20-fundraise.hf.space/docs) |
| Status layanan | [`GET /health`](https://artixz20-fundraise.hf.space/health) |
| Prediksi sentimen | `POST /predict` |

`POST /predict` menerima satu teks ulasan dalam JSON dan membutuhkan header `X-API-Key`. Respons memuat label `negatif` atau `positif` beserta skor softmax kelas terpilih. Skor tersebut bukan rating atau probabilitas yang telah dikalibrasi. Jangan pernah menaruh API key di frontend, README, atau repository; gunakan secret pada backend atau pengaturan layanan.

Panduan request, error, deployment, dan contoh integrasi backend tersedia di [README Model](Model/README.md).

### Batasan model

- Data training berasal dari domain ulasan restoran, sedangkan ulasan target berasal dari cat cafe; pergeseran domain dapat memengaruhi hasil.
- Model tidak menyediakan kelas netral.
- Teks yang melebihi 256 token dipotong saat inferensi.
- Confidence bukan bukti kebenaran prediksi atau probabilitas terkalibrasi.
- Performa pada ulasan target belum diukur dengan label anotasi manusia.

## Analisis Data Adopsi dan Pencocokan

Notebook `Data Analisis/BilikKucing.ipynb` menganalisis respons formulir calon adopter dan profil empat kucing open adopt: Petsy, Spot, Merry, dan Boncil. Analisis mencakup pembersihan data, eksplorasi profil dan minat, pemeriksaan konsistensi, serta rekomendasi bagi pengelola dan tim pengembang.

### Data dan temuan ringkas

- Formulir berisi 226 baris awal dan 29 kolom; setelah pembersihan terdapat 220 adopter unik serta 223 pasangan adopter-kucing.
- Dipsy, Merry, dan Alien menerima 49,8% pilihan. Sebanyak 32,3% pilihan mengarah ke empat kucing open adopt yang dianalisis.
- Sebanyak 65,0% pendaftar belum memiliki kucing. Alasan mencari pendamping disebut oleh 52,3%, dan karakter manja paling banyak dicari (59,1%).
- Perkiraan pendaftar yang memerlukan verifikasi admin berkisar 23,2%-27,3%, bergantung pada definisi yang digunakan.
- Sedikitnya satu penalti kecocokan berlaku pada 38,2% pendaftar untuk Petsy, 53,6% untuk Merry, 70,0% untuk Spot, dan 95,5% untuk Boncil.
- Dataset adopter simulasi hanya digunakan untuk perbandingan terhadap data nyata dan memiliki komposisi berbeda. Dataset kucing yang dibahas untuk tim AI mencakup 16 profil asli dan 84 profil simulasi.

Data pendukung terdapat pada [Spreadsheet Data Adopsi dan Pencocokan](https://docs.google.com/spreadsheets/d/1xTqSfPbIId4OpeS9uryZnambm2HaEd9rmxjVh7M-3Wg/edit?gid=1191664133#gid=1191664133). Lihat [README Data Analisis](Data%20Analisis/README.md) untuk uraian dan batasan lebih lengkap.

### Batasan analisis

- Data hanya mewakili orang yang mendaftar, bukan seluruh pengunjung kafe.
- Sebagian besar pilihan (67,7%) mengarah ke kucing di luar empat kucing open adopt tersebut.
- Preferensi keramahan, energi, jenis kelamin, dan usia diturunkan dari teks bebas; jenis kelamin dan usia jarang disebut sehingga hasilnya merupakan batas bawah.
- Beberapa hasil bergantung pada definisi pengalaman memelihara kucing, pengelompokan pekerjaan, dan alasan “menambah koleksi”.
- Tidak tersedia hasil adopsi, data pengembalian, atau label kecocokan. Analisis ini tidak mengukur akurasi rekomendasi maupun dampaknya pada keberhasilan adopsi.

## Ringkasan Evaluasi dan Batasan

| Luaran | Bukti yang tersedia | Yang belum dapat disimpulkan |
| --- | --- | --- |
| Dashboard | Ringkasan 303 ulasan dan fitur eksplorasi snapshot. | Tren atau perubahan ulasan terbaru tanpa pembaruan data. |
| Model sentimen | Accuracy dan Macro-F1 pada validation internal dari data training. | Kinerja terukur pada ulasan Google Maps tanpa label target. |
| Analisis adopsi | Statistik deskriptif pendaftar dan pemeriksaan konsistensi data. | Keberhasilan adopsi, kualitas rekomendasi, atau dampak sistem. |

## Sumber Data

| Sumber | Penggunaan |
| --- | --- |
| Ekspor ulasan Google Maps Bilik Kucing melalui Outscraper | Ringkasan dashboard dan inferensi sentimen pada ulasan berteks. |
| [Jakarta Restaurant Sentiment Data — Open Data.csv](https://github.com/Sleepy-Natto/jakarta-restaurant-sentiment-data/blob/main/Open%20Data.csv) | Salah satu sumber data training sentimen. |
| [Dataset Prosa — data_train_full.tsv](https://www.kaggle.com/datasets/ilhamfp31/dataset-prosa?resource=download&select=data_train_full.tsv) | Salah satu sumber data training sentimen. |
| Form calon adopter dan profil kucing | Analisis agregat pada notebook adopsi; data sumber tidak disertakan di repository. |
| Spreadsheet data calon adopter dan kucing | Referensi data pendukung untuk analisis pencocokan. |

## Struktur Repository

```text
Dashboard-Sentimen/
├── Dashboard/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── reviews-data.js
│   ├── LOGO/
│   ├── ILLUSTRATIONS/
│   └── README.md
├── Model/
│   ├── app.py
│   ├── inference.py
│   ├── config.json
│   ├── tokenizer.json
│   ├── tokenizer_config.json
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── Sentimen_Bilik_Kucing.ipynb
│   ├── train_id_en.csv
│   ├── Outscraper-20261217095216s82a7.csv
│   ├── Outscraper-20261217095216s82a7_indobert_predictions.csv
│   └── README.md
├── Data Analisis/
│   ├── BilikKucing.ipynb
│   └── README.md
└── README.md
```

## Menjalankan Dashboard Secara Lokal

Dashboard tidak membutuhkan instalasi paket. Dari root repository, jalankan server statis:

```powershell
Set-Location .\Dashboard
python -m http.server 8000
```

Buka `http://localhost:8000` di browser. Cara publikasi ke Vercel dijelaskan di [README Dashboard](Dashboard/README.md). Cara menjalankan notebook dan API model dijelaskan di [README Model](Model/README.md); notebook analisis adopter dijelaskan di [README Data Analisis](Data%20Analisis/README.md).

## Privasi dan Penggunaan Data

- Berkas ulasan dan prediksi dapat berisi teks ulasan, nama tampilan, atau tautan foto. Tinjau isi data sebelum membuat repository atau situs menjadi publik.
- Snapshot dashboard bersifat statis; mengganti data memerlukan pembaruan berkas dashboard dan hasil terkait.
- Jangan menaruh API key atau secret dalam kode frontend, notebook yang dibagikan, atau Git. Konfigurasikan secret pada layanan atau backend.
- Data sumber calon adopter dapat memuat informasi pribadi dan tidak disertakan di repository. Gunakan hanya ekspor anonim untuk kebutuhan internal dan jangan mempublikasikan data pendaftar.
- Pastikan izin akses dan publikasi spreadsheet serta sumber data pihak ketiga sesuai ketentuan pemiliknya.
