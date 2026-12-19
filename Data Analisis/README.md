# Analisis Data Adopsi dan Pencocokan

Notebook [BilikKucing.ipynb](BilikKucing.ipynb) menganalisis profil dan minat calon adopter Bilik Kucing untuk memberi masukan bagi pengelola serta tim yang mengembangkan sistem pencocokan adopter-kucing. Analisis bersifat deskriptif; notebook ini tidak mengukur akurasi sistem rekomendasi atau keberhasilan adopsi.

Data pendukung calon adopter, profil kucing, dan pencocokan dapat dilihat di [Spreadsheet Data Adopsi dan Pencocokan](https://docs.google.com/spreadsheets/d/1xTqSfPbIId4OpeS9uryZnambm2HaEd9rmxjVh7M-3Wg/edit?gid=1191664133#gid=1191664133).

## Cakupan dan data

- Respons formulir calon adopter: 226 baris awal dan 29 kolom. Setelah pembersihan dan penggabungan pengisian ulang, data menjadi 220 adopter unik dan 223 pasangan adopter-kucing.
- Profil empat kucing open adopt: Petsy, Spot, Merry, dan Boncil.
- Dataset adopter simulasi digunakan hanya untuk membandingkan komposisinya dengan pendaftar nyata. Dataset kucing campuran (16 profil asli dan 84 simulasi) dibahas terpisah sebagai bahan serah-terima tim AI.
- Nama, alamat, nomor telepon, kontak darurat, dan teks bebas tidak disertakan pada berkas serah-terima yang dianonimkan.

## Temuan utama

- Dipsy, Merry, dan Alien menerima 49,8% pilihan; 32,3% pilihan mengarah ke empat kucing open adopt yang dianalisis.
- Sebanyak 65,0% pendaftar belum memiliki kucing. Alasan mencari pendamping disebut oleh 52,3%, dan karakter manja paling banyak dicari (59,1%).
- Perkiraan pendaftar yang memerlukan verifikasi admin berkisar 23,2%-27,3%, bergantung pada definisi yang digunakan.
- Sedikitnya satu penalti kecocokan berlaku pada 38,2% pendaftar untuk Petsy, 53,6% untuk Merry, 70,0% untuk Spot, dan 95,5% untuk Boncil.
- Komposisi dataset adopter simulasi berbeda dari pendaftar nyata; gunakan data simulasi hanya sesuai tujuan dan labelnya.

## Batasan dan interpretasi

- Data hanya mewakili orang yang mendaftar, bukan seluruh pengunjung kafe.
- Sebagian besar pilihan (67,7%) mengarah ke kucing di luar empat kucing open adopt tersebut.
- Preferensi keramahan, energi, jenis kelamin, dan usia diturunkan dari teks bebas. Jenis kelamin dan usia jarang disebut, sehingga hasilnya merupakan batas bawah.
- Beberapa temuan berubah menurut definisi, khususnya pengalaman memelihara kucing, pengelompokan pekerjaan, dan alasan “menambah koleksi”.
- Tidak tersedia hasil adopsi, data pengembalian kucing, atau label kecocokan. Karena itu, hasil tidak dapat digunakan untuk menyimpulkan akurasi rekomendasi maupun dampaknya pada keberhasilan adopsi.

## Menjalankan notebook

Notebook disiapkan untuk Google Colab. Untuk menjalankannya ulang, sediakan file sumber formulir adopter dan profil kucing yang digunakan notebook, lalu sesuaikan lokasi file pada cell setup. File sumber tersebut tidak disertakan di folder ini. Dataset simulasi yang diperlukan untuk bagian perbandingan juga perlu disediakan saat cell tersebut dijalankan.

Notebook menghasilkan beberapa berkas serah-terima anonim, seperti `adopter_nyata_bersih.csv`, `minat_kucing.csv`, `kamus_data.csv`, dan `log_keputusan_cleaning.csv`. Berkas ini ditujukan untuk penggunaan tim internal. Jangan mengunggah formulir sumber atau data pendaftar ke repository publik; periksa output notebook sebelum membagikannya.
