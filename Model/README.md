---
title: Bilik Kucing Sentiment Model
emoji: 🐱
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
---

# Model Sentimen Bilik Kucing

Folder ini memuat notebook eksperimen sentimen, data training, data ulasan target, dan hasil prediksi untuk dashboard. Model klasifikasi yang dipilih adalah IndoBERT fine-tuned untuk dua kelas: `negatif` dan `positif`. Dokumentasi API di bawah menjelaskan layanan inferensi yang dipublikasikan secara terpisah di Hugging Face Spaces.

## Isi folder

| Berkas | Keterangan |
| --- | --- |
| [Sentimen_Bilik_Kucing.ipynb](Sentimen_Bilik_Kucing.ipynb) | Analisis data, training, evaluasi, dan inferensi |
| `train_id_en.csv` | Data berlabel untuk training dan validation |
| `Outscraper-20261217095216s82a7.csv` | Snapshot 303 ulasan Google Maps sebagai data target |
| `Outscraper-20261217095216s82a7_indobert_predictions.csv` | Hasil prediksi pada snapshot target |
| `app.py`, `inference.py` | API dan alur inferensi |
| [Bobot `model.safetensors`](https://drive.google.com/file/d/1hbIMNohPPAtMD2HOQ5dsCdBVnD4Pra3a/view?usp=drive_link) | Unduh bobot model IndoBERT dari Google Drive; file tidak disimpan di repository karena ukurannya melebihi batas GitHub |
| `config.json`, `tokenizer.json`, `tokenizer_config.json` | Konfigurasi dan tokenizer untuk model API |
| `requirements.txt`, `Dockerfile` | Dependensi dan konfigurasi deployment |

Data training bersumber dari [Open Data.csv dari Jakarta Restaurant Sentiment Data](https://github.com/Sleepy-Natto/jakarta-restaurant-sentiment-data/blob/main/Open%20Data.csv) dan [data_train_full.tsv dari Dataset Prosa](https://www.kaggle.com/datasets/ilhamfp31/dataset-prosa?resource=download&select=data_train_full.tsv). Ulasan target Bilik Kucing tidak digunakan untuk training atau validation.

Untuk menjalankan API secara lokal atau membangun ulang Space, unduh bobot dari tautan Google Drive di atas dan letakkan sebagai `Model/model.safetensors` bersama file konfigurasi dan tokenizer. Pastikan akses Google Drive diatur agar anggota tim yang memerlukan file dapat mengunduhnya.

## Alamat layanan

| Layanan | URL |
| --- | --- |
| Halaman Space | https://huggingface.co/spaces/ArtixZ20/FundRaise |
| Base URL API | https://artixz20-fundraise.hf.space |
| Prediksi sentimen | https://artixz20-fundraise.hf.space/predict |
| Pemeriksaan layanan | https://artixz20-fundraise.hf.space/health |
| Dokumentasi interaktif | https://artixz20-fundraise.hf.space/docs |

Gunakan Base URL API untuk request dari backend. Halaman Space adalah halaman pengelolaan dan tampilan aplikasi.

## Autentikasi

Endpoint `POST /predict` membutuhkan header `X-API-Key`. Nilainya harus sama dengan secret `SENTIMENT_API_KEY` di pengaturan Space.

```http
X-API-Key: <SENTIMENT_API_KEY>
Content-Type: application/json
```

`SENTIMENT_API_KEY` merupakan kunci aplikasi yang dibuat sendiri, bukan access token Hugging Face. Simpan nilainya di environment backend dan bagikan hanya kepada pihak yang membutuhkan akses. Jangan menulis kunci asli dalam README, commit Git, atau kode frontend.

Endpoint `/health` dan halaman `/docs` tidak memerlukan kunci, tetapi eksekusi prediksi melalui `/docs` tetap membutuhkan autentikasi.

## Prediksi sentimen

**Method:** `POST`  
**Path:** `/predict`

### Request

```json
{
  "text": "Tempatnya nyaman dan pelayanannya ramah."
}
```

| Field | Tipe | Ketentuan |
| --- | --- | --- |
| `text` | string | Wajib, 1–10.000 karakter, dan tidak kosong setelah preprocessing |

API menerima satu teks per request. Input model dibatasi hingga 256 token melalui truncation; bagian teks yang melewati batas tersebut tidak ikut diproses.

### Response berhasil — HTTP 200

Contoh berikut hanya menggambarkan struktur respons. Label dan angka sebenarnya bergantung pada hasil model.

```json
{
  "label": "positif",
  "score": 0.97
}
```

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `label` | string | Kelas dengan skor tertinggi: `negatif` atau `positif` |
| `score` | float | Skor softmax kelas terpilih, dalam rentang 0–1 |

`score` bukan rating ulasan atau probabilitas yang telah dikalibrasi. Skor `0.97` pada label `negatif` berarti kelas negatif mendapatkan skor softmax `0.97`; angka itu tidak berarti ulasannya positif. Model tidak menyediakan kelas netral.

### Response error

| Status | Penyebab | Tindakan |
| --- | --- | --- |
| `401` | Header API key tidak ada atau salah | Cocokkan `X-API-Key` dengan secret di Space |
| `422` | Body tidak sesuai, teks kosong setelah dibersihkan, atau teks terlalu panjang | Kirim JSON dengan `text` yang valid |
| `500` | Kesalahan internal saat prediksi | Periksa runtime logs Space |

Contoh respons autentikasi gagal:

```json
{
  "detail": "Invalid API key."
}
```

Contoh teks kosong setelah preprocessing:

```json
{
  "detail": "Review text must not be empty."
}
```

Kesalahan validasi schema dari FastAPI dapat menggunakan `detail` berbentuk array.

## Notebook analisis dan pemodelan

Notebook [Sentimen_Bilik_Kucing.ipynb](Sentimen_Bilik_Kucing.ipynb) mendokumentasikan analisis ulasan Google Maps Bilik Kucing Depok dan eksperimen klasifikasi sentimen. Alurnya mengikuti CRISP-DM, dari pemahaman data dan persiapan hingga evaluasi dan ekspor hasil inferensi.

### Alur eksperimen

- Data yang diprediksi berasal dari ulasan Google Maps Bilik Kucing dalam `Outscraper-20261217095216s82a7.csv`. Data ini digunakan untuk analisis rating, tanggal, dan ketersediaan teks serta inferensi akhir, bukan untuk training atau validation. Rating target tidak dijadikan label sentimen maupun fitur model.
- Data berlabel dari `train_id_en.csv` dipakai untuk melatih dan membandingkan TF-IDF + Logistic Regression sebagai baseline dengan IndoBERT sebagai model yang dipilih untuk deployment.
- `train_id_en.csv` merupakan data training yang disiapkan dari kedua sumber yang ditautkan di bagian Isi folder.
- Kedua model dievaluasi pada validation split stratified 80:20 dari data training. Hasilnya:

  | Model | Accuracy | Macro-F1 |
  | --- | ---: | ---: |
  | TF-IDF + Logistic Regression (word + character n-gram) | 0.9204 | 0.8344 |
  | IndoBERT fine-tuned | 0.9479 | 0.8728 |

  Angka ini hanya berlaku untuk validation internal, bukan evaluasi pada ulasan Google Maps Bilik Kucing.
- IndoBERT memprediksi ulasan Google Maps yang memiliki teks. Ekspor `Outscraper-20261217095216s82a7_indobert_predictions.csv` mempertahankan semua baris sumber; ulasan tanpa teks ditandai tidak dapat diprediksi.
- Kode API, konfigurasi, dan tokenizer disertakan di folder ini, tetapi bobot `model.safetensors` disimpan terpisah di [Google Drive](https://drive.google.com/file/d/1hbIMNohPPAtMD2HOQ5dsCdBVnD4Pra3a/view?usp=drive_link) karena berukuran sekitar 249 MB. Unduh dan letakkan di direktori ini sebelum menjalankan API atau membangun ulang deployment. Folder artefak eksperimen `model_artifacts/` dan file baseline TF-IDF `.joblib` tidak disertakan.

### Menjalankan notebook

Notebook saat ini disiapkan untuk Google Colab dan memasang Google Drive pada cell awal. Sesuaikan `target_path` di cell setup ke folder yang berisi `Outscraper-20261217095216s82a7.csv` dan `train_id_en.csv`. Notebook memerlukan dependensi analisis Python, scikit-learn, PyTorch, dan Transformers; akses internet diperlukan untuk mengunduh model dasar `indobenchmark/indobert-base-p1`. GPU disarankan untuk mempercepat fine-tuning.

Evaluasi hanya mengukur performa pada validation internal dari data training, bukan pada ulasan Bilik Kucing. Perbedaan domain data training dan target dapat memengaruhi hasil, dan confidence model bukan probabilitas terkalibrasi. Periksa output notebook dan CSV hasil sebelum membagikannya karena dapat memuat teks ulasan.

## Pengujian melalui Postman

1. Buat request dengan method **POST**.
2. Masukkan URL `https://artixz20-fundraise.hf.space/predict`.
3. Di tab **Headers**, tambahkan `X-API-Key` dengan nilai secret `SENTIMENT_API_KEY` dan `Content-Type` dengan nilai `application/json`.
4. Pilih **Body → raw → JSON**.
5. Masukkan body berikut, lalu klik **Send**.

```json
{
  "text": "Tempatnya nyaman dan pelayanannya ramah."
}
```

Untuk mencoba lewat browser, buka `/docs`, klik **Authorize**, masukkan nilai kunci saja tanpa awalan `Bearer`, lalu gunakan **POST /predict → Try it out → Execute**.

## Integrasi backend Node.js

Contoh berikut menggunakan `fetch` bawaan Node.js 18 atau lebih baru. Atur environment pada layanan backend:

```dotenv
SENTIMENT_API_URL=https://artixz20-fundraise.hf.space/predict
SENTIMENT_API_KEY=<kunci_yang_sama_dengan_secret_di_space>
```

Environment harus sudah dimuat oleh platform hosting atau konfigurasi aplikasi. Jika memakai file `.env` lokal, muat dengan mekanisme yang digunakan proyek dan masukkan file tersebut ke `.gitignore`.

```javascript
async function predictSentiment(text) {
  const url = process.env.SENTIMENT_API_URL;
  const apiKey = process.env.SENTIMENT_API_KEY;

  if (!url || !apiKey) {
    throw new Error("Konfigurasi API sentimen belum lengkap.");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": apiKey,
    },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(60000),
  });

  if (!response.ok) {
    throw new Error(`API sentimen mengembalikan HTTP ${response.status}.`);
  }

  return response.json();
}

// Panggil dari handler atau service backend:
// const result = await predictSentiment("Tempatnya nyaman.");
// result.label dan result.score dapat disimpan bersama ulasan.
```

Tangani error dan timeout pada handler pemanggil. Timeout 60 detik di atas merupakan contoh konfigurasi, bukan jaminan waktu respons layanan.

## Pemeriksaan layanan

Kirim `GET https://artixz20-fundraise.hf.space/health` tanpa API key. Contoh respons saat aplikasi siap:

```json
{
  "status": "ok",
  "model_loaded": true,
  "device": "cpu"
}
```

Endpoint ini menunjukkan aplikasi telah menyelesaikan pemuatan model. Endpoint tersebut tidak mengukur akurasi maupun kualitas prediksi.

## File deployment

Semua file berikut ditempatkan langsung di folder utama repository Space:

| File | Fungsi |
| --- | --- |
| `app.py` | Endpoint, validasi input, dan autentikasi |
| `inference.py` | Preprocessing, pemuatan model, dan prediksi |
| `requirements.txt` | Dependensi Python |
| `Dockerfile` | Build dan perintah menjalankan server |
| `README.md` | Konfigurasi Docker Space dan dokumentasi |
| `config.json` | Konfigurasi IndoBERT dan pemetaan label |
| `model.safetensors` | Bobot model hasil fine-tuning |
| `tokenizer.json` | Tokenizer model |
| `tokenizer_config.json` | Konfigurasi tokenizer |

Unduh `model.safetensors` dari [Google Drive](https://drive.google.com/file/d/1hbIMNohPPAtMD2HOQ5dsCdBVnD4Pra3a/view?usp=drive_link), lalu letakkan bersama file deployment sebelum mengunggahnya ke Space. Sertakan file tokenizer tambahan dari paket model jika ada. Model dibaca dari direktori lokal aplikasi; deployment ini tidak memerlukan `MODEL_REPO_ID` atau unduhan model saat runtime.

## Deployment ke Hugging Face Spaces

1. Buat Space dengan SDK **Docker** dan hardware **CPU Basic**.
2. Unduh bobot `model.safetensors` dari Google Drive, lalu unggah file aplikasi, bobot, konfigurasi, serta tokenizer ke folder utama Space.
3. Buka **Settings → Variables and secrets** dan tambahkan secret bernama `SENTIMENT_API_KEY`.
4. Tunggu build dan startup selesai. Jika startup gagal, periksa logs.
5. Uji `/health`, lalu kirim request terautentikasi ke `/predict`.

Untuk membuat nilai secret, jalankan di terminal lokal:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Server berjalan pada `0.0.0.0:7860` dengan satu worker. Model dimuat sekali saat startup. Walaupun checkpoint disimpan dalam FP16, kode inference mengubah model menjadi FP32 di CPU sehingga penggunaan memori saat berjalan lebih besar daripada ukuran file checkpoint.

## Pemrosesan dan batasan model

Preprocessing menguraikan HTML entities, menghapus tag HTML, mengganti URL dengan token teks `URL`, serta merapikan whitespace. Tokenizer kemudian membentuk input IndoBERT; label dipilih menggunakan skor softmax tertinggi.

Model dasar `indobenchmark/indobert-base-p1` di-fine-tune pada data berlabel ulasan berbahasa Indonesia dan Inggris. Evaluasi internal notebook pada 1.382 sampel menghasilkan accuracy `0.9479` dan macro-F1 `0.8728`; metrik ini bukan hasil pengujian pada ulasan Google Maps Bilik Kucing.

Data sumber mencakup ulasan makanan, sementara penggunaan yang dituju adalah ulasan cat cafe. Evaluasi dengan ulasan yang mewakili pengguna Bilik Kucing diperlukan untuk menilai kinerja pada domain tersebut. Periksa lisensi model dasar sebelum mendistribusikan ulang bobot; dokumentasi ini tidak menetapkan lisensi baru atas model.
