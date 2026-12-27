// =========================================
// DATA GAME
// File ini hanya berisi data, bukan logika.
// Soal quiz dan tantangan akan ditambahkan di sini.
// =========================================

const GAME_INFO = {
  title: "Junior Word Adventure",
  subtitle: "The Final Mission"
};

// Jumlah bintang paling banyak yang bisa dikumpulkan satu pemain
const MAX_STARS = 5;

// Daftar empat misi sesuai urutan permainan
const MISSIONS = [
  {
    id: 1,
    title: "Kenali Microsoft Word",
    description: "Uji pengetahuanmu tentang berbagai fitur Microsoft Word.",
    image: "assets/images/island-1.svg"
  },
  {
    id: 2,
    title: "Tantangan Detektif Word",
    description: "Temukan kesalahan pada dokumen dan bantu memperbaikinya.",
    image: "assets/images/island-2.svg"
  },
  {
    id: 3,
    title: "Praktik Langsung",
    description: "Saatnya membuat karya sendiri menggunakan Microsoft Word!",
    image: "assets/images/island-3.svg"
  },
  {
    id: 4,
    title: "Word Champion Challenge",
    description: "Hadapi tantangan terakhir dan buktikan kemampuanmu!",
    image: "assets/images/island-4.svg"
  }
];

// Aturan nilai, syarat bintang, dan pesan hasil untuk setiap misi.
// Pesan diurutkan dari skor tertinggi.
const MISSION_SCORING = {
  1: {
    pointsPerItem: 10,
    minScoreForStar: 70,
    messages: [
      { minScore: 100, text: "LUAR BIASA! Kamu benar-benar mengenal Microsoft Word!" },
      { minScore: 70, text: "KEREN! Kamu sudah memahami sebagian besar fitur Word!" },
      { minScore: 0, text: "Jangan menyerah! Sekarang kamu sudah belajar banyak hal baru." }
    ]
  },
  2: {
    pointsPerItem: 20,
    minScoreForStar: 80,
    messages: [
      { minScore: 80, text: "KERJA BAGUS, DETEKTIF! Dokumen sudah kembali rapi!" },
      { minScore: 0, text: "Penyelidikan yang seru! Yuk, periksa lagi dokumennya bersama Detektif Miko." }
    ]
  },
  4: {
    pointsPerItem: 20,
    minScoreForStar: 60, // 3 jawaban benar
    messages: [
      { minScore: 60, text: "LUAR BIASA! Kamu berhasil menyelesaikan semua petualangan!" },
      { minScore: 0, text: "Hampir sampai! Yang terpenting, kamu sudah belajar dan menyelesaikan tantangan terakhir!" }
    ]
  }
};

// Gelar akhir berdasarkan total bintang, urut dari yang tertinggi
const ACHIEVEMENT_TITLES = [
  { minStars: 5, title: "WORD MASTER" },
  { minStars: 4, title: "WORD EXPERT" },
  { minStars: 3, title: "WORD EXPLORER" },
  { minStars: 1, title: "WORD BEGINNER" },
  { minStars: 0, title: "WORD ADVENTURER" }
];

// Pesan penyemangat di header, urut dari 0 misi selesai sampai 4 misi selesai
const PROGRESS_MESSAGES = [
  "Petualanganmu baru dimulai.",
  "Awal yang hebat, terus melangkah!",
  "Kamu sudah setengah jalan!",
  "Satu misi lagi menuju juara!",
  "Semua misi selesai, kamu hebat!"
];

// Pesan saat pemain mengklik misi yang masih terkunci (dipilih acak)
const LOCKED_MESSAGES = [
  "Selesaikan misi sebelumnya dulu, petualang!",
  "Ups, gemboknya masih tidur! Selesaikan misi sebelumnya untuk membangunkannya.",
  "Sabar ya, kapalmu belum bisa berlayar ke pulau ini!"
];

// Pilihan avatar di halaman Player Setup
const AVATARS = [
  { id: "avatar-1", label: "Si Kacamata", image: "assets/images/avatar-1.svg" },
  { id: "avatar-2", label: "Si Pita", image: "assets/images/avatar-2.svg" },
  { id: "avatar-3", label: "Si Topi", image: "assets/images/avatar-3.svg" },
  { id: "avatar-4", label: "Si Kuncir", image: "assets/images/avatar-4.svg" },
  { id: "avatar-5", label: "Si Hoodie", image: "assets/images/avatar-5.svg" },
  { id: "avatar-6", label: "Si Robot", image: "assets/images/avatar-6.svg" }
];

// ---------- MISI 1: KENALI MICROSOFT WORD ----------

// Soal quiz. correctIndex adalah urutan jawaban benar, dihitung dari 0:
// 0 = A, 1 = B, 2 = C, 3 = D
const QUIZ_QUESTIONS = [
  {
    question: "Apa fungsi tombol Bold pada Microsoft Word?",
    icon: "bi-type-bold",
    options: [
      "Memiringkan tulisan.",
      "Menebalkan tulisan.",
      "Menghapus tulisan.",
      "Mengubah warna tulisan."
    ],
    correctIndex: 1,
    hint: "Lihat ikon huruf B di atas. Bentuknya tipis atau gemuk?",
    explanation: "Bold digunakan untuk membuat tulisan menjadi lebih tebal."
  },
  {
    question: "Apa fungsi tombol Italic?",
    icon: "bi-type-italic",
    options: [
      "Membuat tulisan miring.",
      "Membuat tulisan besar.",
      "Menghapus tulisan.",
      "Menyimpan dokumen."
    ],
    correctIndex: 0,
    hint: "Lihat ikon huruf I di atas. Apakah dia berdiri tegak?",
    explanation: "Italic digunakan untuk membuat tulisan menjadi miring."
  },
  {
    question: "Apa fungsi Underline?",
    icon: "bi-type-underline",
    options: [
      "Memberikan garis di bawah tulisan.",
      "Memberikan garis di atas tulisan.",
      "Memperbesar huruf.",
      "Membuat tulisan menjadi tebal."
    ],
    correctIndex: 0,
    hint: "Dalam bahasa Inggris, under artinya bawah dan line artinya garis.",
    explanation: "Underline digunakan untuk memberikan garis bawah pada teks."
  },
  {
    question: "Bagaimana cara memperbesar ukuran huruf?",
    icon: "bi-fonts",
    options: [
      "Menggunakan Font Size.",
      "Menggunakan Save.",
      "Menggunakan Copy.",
      "Menggunakan Undo."
    ],
    correctIndex: 0,
    hint: "Dalam bahasa Inggris, size artinya ukuran.",
    explanation: "Font Size digunakan untuk mengatur ukuran huruf."
  },
  {
    question: "Apa fungsi Font Color?",
    icon: "bi-palette-fill",
    options: [
      "Mengatur warna huruf.",
      "Menghapus huruf.",
      "Mengatur jarak halaman.",
      "Mengubah nama dokumen."
    ],
    correctIndex: 0,
    hint: "Dalam bahasa Inggris, color artinya warna.",
    explanation: "Font Color digunakan untuk mengubah warna tulisan."
  },
  {
    question: "Apa fungsi Align Center?",
    icon: "bi-text-center",
    options: [
      "Membuat tulisan rata kiri.",
      "Membuat tulisan rata kanan.",
      "Membuat tulisan rata tengah.",
      "Menghapus paragraf."
    ],
    correctIndex: 2,
    hint: "Dalam bahasa Inggris, center artinya tengah.",
    explanation: "Align Center digunakan untuk meratakan tulisan ke tengah."
  },
  {
    question: "Apa fungsi Align Left?",
    icon: "bi-text-left",
    options: [
      "Meratakan tulisan ke kiri.",
      "Meratakan tulisan ke kanan.",
      "Meratakan tulisan ke tengah.",
      "Membuat tulisan menjadi miring."
    ],
    correctIndex: 0,
    hint: "Dalam bahasa Inggris, left artinya kiri.",
    explanation: "Align Left membuat tulisan rata kiri."
  },
  {
    question: "Apa fungsi Align Right?",
    icon: "bi-text-right",
    options: [
      "Meratakan tulisan ke kiri.",
      "Meratakan tulisan ke kanan.",
      "Meratakan tulisan ke tengah.",
      "Menebalkan tulisan."
    ],
    correctIndex: 1,
    hint: "Dalam bahasa Inggris, right artinya kanan.",
    explanation: "Align Right membuat tulisan rata kanan."
  },
  {
    question: "Mengapa kita perlu menyimpan dokumen Word?",
    icon: "bi-folder-fill",
    options: [
      "Agar pekerjaan tidak hilang dan dapat dibuka kembali.",
      "Agar komputer mati.",
      "Agar tulisan terhapus.",
      "Agar ukuran huruf berubah."
    ],
    correctIndex: 0,
    hint: "Bayangkan kamu ingin melanjutkan ceritamu besok pagi.",
    explanation: "Menyimpan dokumen membantu kita menjaga hasil pekerjaan."
  },
  {
    question: "Tombol atau perintah apa yang digunakan untuk menyimpan dokumen?",
    icon: "bi-file-earmark-text-fill",
    options: [
      "Save.",
      "Delete.",
      "Print.",
      "Close."
    ],
    correctIndex: 0,
    hint: "Delete artinya hapus, print artinya cetak, dan close artinya tutup.",
    explanation: "Save digunakan untuk menyimpan dokumen."
  }
];


// ---------- MISI 2: TANTANGAN DETEKTIF WORD ----------

// Setiap kasus berisi satu dokumen dengan satu kesalahan.
// - parts        : isi dokumen (title, paragraph, list, atau table)
// - suspectIndex : bagian yang salah, dihitung dari 0
// - problemLook  : tampilan bagian itu saat masih salah
// - options.look : tampilan bagian itu setelah alat dipakai ("" = rapi)
// Arti setiap tampilan ada di style.css, contoh "is-left" = .doc-part.is-left
const DETECTIVE_CASES = [
  {
    title: "Judul Berantakan",
    fileName: "Liburan.docx",
    clue: "Tulisan paling besar seharusnya ada di tengah halaman, tetapi malah menempel di kiri. Klik tulisan itu!",
    parts: [
      { type: "title", text: "LIBURAN SEKOLAH" },
      { type: "paragraph", sentences: ["Liburan ini aku pergi ke rumah nenek.", "Setiap pagi aku membantu nenek memberi makan ayam."] },
      { type: "paragraph", sentences: ["Sore harinya aku bermain layang-layang di sawah.", "Aku senang sekali!"] }
    ],
    suspectIndex: 0,
    problemLook: "is-left",
    question: "Apa yang harus dilakukan agar judul berada di tengah halaman?",
    options: [
      { text: "Align Left", icon: "bi-text-left", look: "is-left" },
      { text: "Align Center", icon: "bi-text-center", look: "" },
      { text: "Align Right", icon: "bi-text-right", look: "is-right" }
    ],
    correctIndex: 1,
    explanation: "Judulnya masih rata kiri. Align Center memindahkan judul ke tengah halaman."
  },
  {
    title: "Huruf Belum Tebal",
    fileName: "Kegiatan.docx",
    clue: "Ada tulisan penting yang hurufnya terlalu tipis. Klik bagian itu!",
    parts: [
      { type: "title", text: "KEGIATAN FAVORITKU" },
      { type: "paragraph", sentences: ["Inilah kegiatan yang paling aku suka:"] },
      { type: "list", items: ["Bersepeda", "Menggambar", "Membaca komik", "Bermain bola"] }
    ],
    suspectIndex: 0,
    problemLook: "is-thin",
    question: "Judul ini seharusnya menggunakan huruf tebal. Apa yang harus dilakukan?",
    options: [
      { text: "Bold", icon: "bi-type-bold", look: "" },
      { text: "Italic", icon: "bi-type-italic", look: "is-thin is-italic" },
      { text: "Underline", icon: "bi-type-underline", look: "is-thin is-underlined" }
    ],
    correctIndex: 0,
    explanation: "Judulnya masih tipis. Bold membuat huruf menjadi tebal."
  },
  {
    title: "Ukuran Huruf",
    fileName: "Kucingku.docx",
    clue: "Ada tulisan yang seharusnya besar, tetapi malah sekecil isi dokumen. Klik bagian itu!",
    parts: [
      { type: "title", text: "KUCINGKU SI BELANG" },
      { type: "paragraph", sentences: ["Aku punya kucing bernama Belang.", "Bulunya oranye dan putih."] },
      { type: "paragraph", sentences: ["Belang suka tidur di atas keyboard komputerku.", "Kalau lapar, dia mengeong keras sekali."] }
    ],
    suspectIndex: 0,
    problemLook: "is-small",
    question: "Bagaimana cara membuat judul lebih besar daripada isi tulisan?",
    options: [
      { text: "Menggunakan Font Size", icon: "bi-fonts", look: "" },
      { text: "Menggunakan Save", icon: "bi-floppy-fill", look: "is-small" },
      { text: "Menggunakan Undo", icon: "bi-arrow-counterclockwise", look: "is-small" }
    ],
    correctIndex: 0,
    explanation: "Judul dan isinya sama kecil. Font Size mengatur besar kecilnya huruf."
  },
  {
    title: "Warna Tulisan",
    fileName: "Jadwal Piket.docx",
    clue: "Guru meminta judul berwarna biru, tetapi semuanya masih hitam. Klik bagian yang harus diubah!",
    parts: [
      { type: "title", text: "JADWAL PIKET KELAS" },
      { type: "table", rows: [["Hari", "Petugas"], ["Senin", "Dewi dan Raka"], ["Selasa", "Putu dan Sari"], ["Rabu", "Bima dan Lia"]] },
      { type: "paragraph", sentences: ["Jangan lupa menghapus papan tulis, ya!"] }
    ],
    suspectIndex: 0,
    problemLook: "",
    question: "Guru meminta judul dokumen berwarna biru. Fitur apa yang digunakan?",
    options: [
      { text: "Font Color", icon: "bi-palette-fill", look: "is-blue" },
      { text: "Font Size", icon: "bi-fonts", look: "is-big" },
      { text: "Bold", icon: "bi-type-bold", look: "" }
    ],
    correctIndex: 0,
    explanation: "Judulnya masih hitam. Font Color mengubah warna tulisan."
  },
  {
    title: "Paragraf Berantakan",
    fileName: "Hutan.docx",
    clue: "Ada bagian yang barisnya loncat ke sana kemari dan susah dibaca. Klik bagian itu!",
    parts: [
      { type: "title", text: "MENJAGA HUTAN" },
      { type: "paragraph", sentences: ["Hutan adalah rumah bagi banyak hewan."] },
      { type: "paragraph", sentences: ["Pohon membuat udara menjadi segar.", "Akarnya menyimpan air hujan.", "Karena itu, kita harus menjaga hutan.", "Ayo mulai dengan menanam satu pohon!"] }
    ],
    suspectIndex: 2,
    problemLook: "is-messy",
    question: "Bagaimana agar paragraf terlihat rapi dan mudah dibaca?",
    options: [
      { text: "Mengatur perataan teks dengan tepat", icon: "bi-justify", look: "" },
      { text: "Menghapus seluruh paragraf", icon: "bi-trash3-fill", look: "is-deleted" },
      { text: "Memperbesar semua huruf secara acak", icon: "bi-zoom-in", look: "is-messy is-random" }
    ],
    correctIndex: 0,
    explanation: "Tepi paragrafnya tidak teratur. Perataan yang tepat membuat paragraf rapi dan mudah dibaca."
  }
];

// Ucapan Miko saat pemain mengklik bagian yang tidak bermasalah (dipilih acak)
const WRONG_SPOT_MESSAGES = [
  "Bagian ini sudah rapi. Coba selidiki yang lain!",
  "Hmm, tidak ada yang aneh di sini. Cari lagi!",
  "Kumisku tidak bergetar. Pasti bukan di sini!"
];


// ---------- MISI 3: PRAKTIK LANGSUNG DI MICROSOFT WORD ----------

const POSTER_STARS = 2; // bintang jika poster diterima guru

const POSTER_PROJECT = {
  name: "POSTER MINI — KENALI DIRIKU!",
  description: "Setiap anak memiliki cerita, kesukaan, dan cita-cita masing-masing. Buatlah poster sederhana yang menceritakan tentang dirimu.",

  // Isi poster yang wajib dibuat
  contents: [
    { icon: "bi-card-heading", title: "Judul", text: "AKU DAN HOBIKU" },
    { icon: "bi-person-fill", title: "Nama", text: "Nama lengkap atau panggilan" },
    { icon: "bi-mortarboard-fill", title: "Kelas", text: "Misalnya 5 SD" },
    { icon: "bi-text-paragraph", title: "Tentang diriku", text: "Satu paragraf singkat" },
    { icon: "bi-heart-fill", title: "Tiga hobi", text: "Yang paling kamu suka" },
    { icon: "bi-rocket-takeoff-fill", title: "Cita-cita", text: "Satu kalimat saja" }
  ],

  // Syarat format yang wajib, beserta cara melakukannya di Word
  formats: [
    { icon: "bi-type-bold", title: "Judul tebal (Bold)", text: "Blok judulnya, lalu klik tombol B." },
    { icon: "bi-text-center", title: "Judul di tengah", text: "Blok judulnya, lalu klik Align Center." },
    { icon: "bi-fonts", title: "Ukuran huruf berbeda", text: "Atur Font Size. Coba judul 28 dan isi 14." },
    { icon: "bi-palette-fill", title: "Warna huruf", text: "Pakai Font Color, minimal satu kali." },
    { icon: "bi-stars", title: "Tersusun rapi", text: "Beri jarak antarbagian dan cek ejaannya." },
    { icon: "bi-floppy-fill", title: "Simpan", text: "Klik Save, lalu pakai namamu sebagai nama file." }
  ],

  // Tantangan bonus, tidak wajib
  extras: [
    { icon: "bi-type-italic", text: "Italic pada kalimat tertentu" },
    { icon: "bi-type-underline", text: "Underline pada kata tertentu" },
    { icon: "bi-list-ul", text: "Bullet untuk daftar hobi" },
    { icon: "bi-image", text: "Gambar atau ilustrasi (boleh minta bantuan guru)" }
  ]
};

// Contoh poster. Bentuknya sama dengan dokumen di Misi 2,
// jadi digambar dengan fungsi yang sama: renderDocument().
const POSTER_EXAMPLE = {
  fileName: "Andi.docx",
  parts: [
    { type: "title", text: "AKU DAN HOBIKU", look: "is-blue" },
    { type: "paragraph", sentences: ["Nama: Andi"], look: "is-close" },
    { type: "paragraph", sentences: ["Kelas: 5 SD"] },
    { type: "paragraph", sentences: ["Halo! Namaku Andi.", "Aku suka bermain sepak bola dan membaca buku.", "Aku juga senang belajar komputer."] },
    { type: "paragraph", sentences: ["HOBIKU:"], look: "is-bold is-close" },
    { type: "list", items: ["Bermain sepak bola.", "Membaca buku.", "Menggambar."] },
    { type: "paragraph", sentences: ["CITA-CITAKU:"], look: "is-bold is-close" },
    { type: "paragraph", sentences: ["Aku ingin menjadi seorang dokter."] }
  ]
};

// Checklist yang dicentang sendiri oleh murid. Semua wajib.
// id dipakai untuk menyimpan centang, jadi jangan diubah saat game sedang dipakai.
const POSTER_CHECKLIST = [
  { id: "judul", text: "Saya sudah membuat judul." },
  { id: "nama", text: "Saya sudah menulis nama." },
  { id: "kelas", text: "Saya sudah menulis kelas." },
  { id: "paragraf", text: "Saya sudah membuat paragraf tentang diri saya." },
  { id: "hobi", text: "Saya sudah menulis tiga hobi." },
  { id: "cita-cita", text: "Saya sudah menulis cita-cita." },
  { id: "bold", text: "Saya sudah membuat judul Bold." },
  { id: "tengah", text: "Saya sudah mengatur judul menjadi rata tengah." },
  { id: "ukuran", text: "Saya sudah menggunakan ukuran huruf berbeda." },
  { id: "warna", text: "Saya sudah menggunakan warna huruf." },
  { id: "simpan", text: "Saya sudah menyimpan dokumen." }
];


// ---------- MISI 4: WORD CHAMPION CHALLENGE ----------

// - screen  : tulisan di layar laptop. "before" tampilan awal, "after" setelah dijawab.
//             Arti setiap tampilan ada di style.css, contoh "is-thin" = .doc-part.is-thin
// - options : pakai icon, atau sample untuk contoh tulisan "Abc" dengan gaya tertentu
const CHAMPION_CHALLENGES = [
  {
    question: "Ketika ingin membuat judul menjadi tebal, tombol apa yang digunakan?",
    screen: { icon: "bi-pencil-fill", text: "Petualanganku", before: "is-thin", after: "" },
    options: [
      { text: "Bold", icon: "bi-type-bold" },
      { text: "Italic", icon: "bi-type-italic" },
      { text: "Save", icon: "bi-floppy-fill" }
    ],
    correctIndex: 0,
    explanation: "Bold membuat tulisan menjadi tebal, cocok untuk judul."
  },
  {
    question: "Ikon atau fitur apa yang digunakan untuk membuat tulisan berada di tengah?",
    screen: { icon: "bi-arrows", text: "Judulku", before: "is-left", after: "" },
    options: [
      { text: "Align Left", icon: "bi-text-left" },
      { text: "Align Center", icon: "bi-text-center" },
      { text: "Align Right", icon: "bi-text-right" }
    ],
    correctIndex: 1,
    explanation: "Align Center meletakkan tulisan di tengah halaman."
  },
  {
    question: "Apa fungsi Italic?",
    screen: { icon: "bi-question-lg", text: "Halo, Dunia!", before: "is-thin", after: "is-thin is-italic" },
    options: [
      { text: "Menebalkan tulisan", sample: "fw-bold" },
      { text: "Memiringkan tulisan", sample: "fst-italic" },
      { text: "Memberikan garis bawah", sample: "text-decoration-underline" }
    ],
    correctIndex: 1,
    explanation: "Italic membuat tulisan menjadi miring."
  },
  {
    question: "Kamu ingin mengubah warna tulisan menjadi merah. Fitur apa yang digunakan?",
    screen: { icon: "bi-brush-fill", text: "Apel Merah", before: "", after: "is-red" },
    options: [
      { text: "Font Color", icon: "bi-palette-fill" },
      { text: "Font Size", icon: "bi-fonts" },
      { text: "Save", icon: "bi-floppy-fill" }
    ],
    correctIndex: 0,
    explanation: "Font Color mengubah warna tulisan, termasuk menjadi merah."
  },
  {
    question: "Kamu sudah menyelesaikan sebuah dokumen dan ingin menyimpannya. Apa yang harus dilakukan?",
    screen: {
      icon: "bi-file-earmark-text-fill", text: "Ceritaku.docx", before: "is-thin", after: "is-thin",
      noteBefore: "Belum disimpan", noteAfter: "Sudah tersimpan!"
    },
    options: [
      { text: "Delete", icon: "bi-trash3-fill" },
      { text: "Save", icon: "bi-floppy-fill" },
      { text: "Close tanpa menyimpan", icon: "bi-x-circle-fill" }
    ],
    correctIndex: 1,
    explanation: "Save menyimpan dokumen supaya bisa dibuka lagi nanti."
  }
];
