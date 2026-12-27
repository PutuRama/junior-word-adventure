# JUNIOR WORD ADVENTURE — THE FINAL MISSION

Aturan project. Baca file ini setiap kali menerima prompt baru, sebelum mengubah kode.

## 1. Latar Belakang

Game edukasi berbasis web untuk pembelajaran komputer dasar anak SD kelas 4–6.

- Jumlah murid: 4–6 orang.
- Durasi pembelajaran: 90 menit.
- Materi yang telah dipelajari: Microsoft Word dasar.
- Tujuan: menguji dan memperkuat kemampuan menggunakan Microsoft Word melalui permainan interaktif.
- Bahasa aplikasi: Bahasa Indonesia.
- Target perangkat: laptop atau komputer dengan browser.
- Game ini kegiatan penutup pembelajaran, bukan aplikasi ujian formal.

### Cakupan materi Word

Catatan tambahan dari percakapan dengan guru. Materi yang sudah diajarkan:

- Font size (ukuran huruf)
- Font style (gaya huruf)
- Alignment (perataan teks)
- Paragraph (paragraf)
- Text indent (baris menjorok)
- Table (tabel)
- List (daftar)

Soal dan tantangan hanya memakai materi di atas, kecuali guru meminta yang lain.

## 2. Konsep Game

Pemain adalah anggota Junior Computer Club yang menyelesaikan empat misi untuk memperoleh gelar **Microsoft Word Champion**.

Urutan permainan:

1. Landing Page
2. Player Setup
3. Mission Map
4. Mission 1 — Kenali Microsoft Word
5. Mission 2 — Tantangan Detektif Word
6. Mission 3 — Praktik Langsung di Microsoft Word
7. Mission 4 — Word Champion Challenge
8. Final Page — Word Champion Certificate

## 3. Teknologi

Gunakan:

- HTML5
- CSS3
- JavaScript Vanilla
- Bootstrap 5
- Bootstrap Icons
- LocalStorage

Jangan gunakan: React, Vue, Angular, TypeScript, backend, database, atau build tools yang kompleks.

Project harus bisa dijalankan di browser dengan Live Server atau server lokal sederhana.

## 4. Struktur Project

```
junior-word-adventure/
├── index.html          Halaman utama
├── CLAUDE.md           Aturan project
├── css/
│   └── style.css       Semua gaya tampilan
├── js/
│   ├── data.js         Data game: misi, quiz, tantangan
│   └── app.js          Logika game
└── assets/
    ├── images/         Gambar
    ├── sounds/         Musik dan efek suara
    └── icons/          Ikon
```

Jangan terlalu banyak memecah file. Struktur harus tetap sederhana karena project ini juga dipelajari oleh pemula.

## 5. Arah Desain

- Colorful educational adventure
- Cartoon illustration
- Playful learning experience
- Modern children game interface
- Friendly and interactive

Referensi pengalaman bermain: https://insthink.hmtiudayana.id/

Referensi hanya untuk inspirasi alur interaksi, penyampaian cerita, dan pengalaman bermain. Jangan menyalin desain, kode, ilustrasi, atau asetnya.

Warna (tersedia sebagai variabel di `css/style.css`):

| Warna | Fungsi |
|---|---|
| Biru | Warna utama |
| Kuning | Pencapaian |
| Ungu | Petualangan |
| Hijau | Keberhasilan |
| Putih dan pastel | Pendukung |

Hindari tampilan seperti dashboard admin, website perusahaan, atau form ujian.

## 6. Aturan Kode

- Buat kode sesederhana mungkin.
- Gunakan nama fungsi dan variabel yang mudah dimengerti.
- Berikan komentar pada fungsi penting.
- Hindari duplikasi kode.
- Jangan membuat fungsi yang tidak diperlukan.
- Pastikan semua tombol berfungsi.
- Pastikan navigasi antarhalaman berjalan.
- Gunakan satu sistem state permainan yang konsisten.
- Pisahkan data quiz dan tantangan (`data.js`) dari logika permainan (`app.js`).
- Jangan menghapus kode atau file yang tidak berkaitan.
- Jangan mengganti teknologi yang sudah ditentukan.

## 7. Data Pemain

Game dipakai 4–6 murid, bergantian di satu komputer atau di komputer masing-masing.

Setiap pemain memiliki:

- Nama panggilan
- Avatar
- Progres misi
- Jumlah bintang
- Nilai permainan
- Gelar akhir

Aturan:

- Progres satu pemain tidak boleh tercampur dengan pemain lain.
- Simpan data secara lokal dengan LocalStorage.
- Jangan mengirim data anak ke server eksternal.

## 8. Alur Kerja

Prompt pengembangan diberikan bertahap. Setiap kali menerima prompt:

1. Baca CLAUDE.md.
2. Periksa struktur project yang sudah ada.
3. Pahami bagian yang harus dikembangkan.
4. Kerjakan bagian yang diminta saja.
5. Jangan merusak bagian yang sudah berfungsi.
6. Uji fungsi yang baru dibuat.
7. Perbaiki error yang ditemukan.
8. Berikan laporan singkat: file yang diubah dan fitur yang sudah selesai.

**Jangan melanjutkan ke bagian berikutnya sebelum prompt berikutnya diberikan.**
