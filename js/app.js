// =========================================
// LOGIKA GAME
// Data diambil dari js/data.js
//
// Isi file:
// 1. State permainan (data semua pemain)
// 2. Navigasi halaman
// 3. Halaman Player Setup
// 4. Header permainan
// 5. Halaman Mission Map
// 6. Misi 1: quiz Kenali Microsoft Word
// 7. Misi 2: Tantangan Detektif Word
// 8. Misi 3: Praktik Langsung di Microsoft Word
// 9. Misi 4: Word Champion Challenge
// 10. Final Page dan sertifikat
// 11. Rekap kelas
// 12. Musik dan efek suara
// 13. Menjalankan game
// =========================================


// ---------- 1. STATE PERMAINAN ----------

const STORAGE_KEY = "juniorWordAdventure";
const MAX_NAME_LENGTH = 20;

// Satu-satunya tempat menyimpan data permainan:
// - players: daftar semua pemain, masing-masing punya progres sendiri
// - activePlayerId: id pemain yang sedang bermain
// - isMuted: true jika suara dimatikan (belum ada = suara menyala)
// - classRecap: hasil akhir setiap pemain yang sudah menyelesaikan semua misi
let gameState = loadGameState();

// Membaca data dari LocalStorage. Jika belum ada atau rusak, mulai dari kosong.
function loadGameState() {
  try {
    const savedState = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (savedState && Array.isArray(savedState.players)) {
      // Pemain dari versi lama belum punya data misi, jadi beri progres kosong
      savedState.players = savedState.players.map(player =>
        player.missions ? player : { ...createEmptyProgress(), id: player.id, name: player.name, avatarId: player.avatarId }
      );
      savedState.classRecap = savedState.classRecap || [];
      return savedState;
    }
  } catch (error) {
    console.warn("Data permainan tidak bisa dibaca, mulai dari awal.", error);
  }
  return { activePlayerId: null, players: [], classRecap: [] };
}

function saveGameState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
  } catch (error) {
    console.warn("Data permainan tidak bisa disimpan.", error);
  }
}

function getActivePlayer() {
  return gameState.players.find(player => player.id === gameState.activePlayerId);
}

// Progres awal: hanya misi pertama yang terbuka
function createEmptyProgress() {
  return {
    missions: MISSIONS.map(mission => ({
      id: mission.id,
      status: mission.id === 1 ? "available" : "locked", // locked, available, atau completed
      stars: 0,
      score: 0
    })),
    lastAvailableMission: 1, // misi terjauh yang sudah terbuka
    currentMission: 1        // misi terakhir yang dibuka pemain (posisi kapal di peta)
  };
}

// Membuat pemain baru dengan progres kosong, lalu menjadikannya pemain aktif.
// Setiap pemain punya id unik, jadi dua anak bernama sama tidak tercampur.
function createPlayer(name, avatarId) {
  const newPlayer = {
    id: "player-" + Date.now(),
    name: name,
    avatarId: avatarId,
    ...createEmptyProgress()
  };

  gameState.players.push(newPlayer);
  gameState.activePlayerId = newPlayer.id;
  saveGameState();
}

function getMissionProgress(player, missionId) {
  return player.missions.find(mission => mission.id === missionId);
}

function countCompletedMissions(player) {
  return player.missions.filter(mission => mission.status === "completed").length;
}

function hasFinishedAllMissions(player) {
  return countCompletedMissions(player) === MISSIONS.length;
}

// Total bintang = jumlah bintang dari hasil setiap misi
function countStars(player) {
  const totalStars = player.missions.reduce((total, mission) => total + mission.stars, 0);
  return Math.min(totalStars, MAX_STARS);
}

// Dipanggil setiap kali pemain menyelesaikan misi.
// Menyimpan hasilnya, lalu membuka misi berikutnya.
// Jika misi dimainkan ulang, hanya hasil terbaik yang disimpan.
// Contoh result: { stars: 1, score: 80, correct: 8, wrong: 2 }
function completeMission(missionId, result) {
  const player = getActivePlayer();
  const mission = getMissionProgress(player, missionId);
  const nextMission = getMissionProgress(player, missionId + 1);

  if (mission.status === "locked") {
    return;
  }

  if (mission.status !== "completed" || result.stars > mission.stars || result.score > mission.score) {
    Object.assign(mission, result);
  }
  mission.status = "completed";

  if (nextMission && nextMission.status === "locked") {
    nextMission.status = "available";
    player.lastAvailableMission = nextMission.id;
    player.currentMission = nextMission.id;
  }

  // Semua misi selesai: catat atau perbarui hasil akhirnya di rekap kelas
  if (hasFinishedAllMissions(player)) {
    saveToClassRecap(player);
  }

  saveGameState();
}

function getAchievementTitle(totalStars) {
  return ACHIEVEMENT_TITLES.find(achievement => totalStars >= achievement.minStars).title;
}

// Menyimpan hasil akhir pemain ke rekap kelas.
// Totalnya selalu dihitung ulang dari hasil setiap misi, dan setiap pemain hanya
// punya satu catatan. Jadi hasilnya tidak bisa terhitung dua kali.
function saveToClassRecap(player) {
  const { classRecap } = gameState;
  const savedIndex = classRecap.findIndex(result => result.playerId === player.id);
  const totalStars = countStars(player);

  // Misi 3 dinilai guru, jadi tidak punya angka nilai (null)
  const missionResults = player.missions.map(({ id, stars, score, correct, wrong }) => ({
    id, stars, score: MISSION_SCORING[id] ? score : null, correct, wrong
  }));

  const result = {
    playerId: player.id,
    name: player.name,
    avatar: player.avatarId,
    missionResults: missionResults,
    totalStars: totalStars,
    totalScore: missionResults.reduce((total, mission) => total + mission.score, 0),
    achievementTitle: getAchievementTitle(totalStars),
    completionDate: new Date().toISOString()
  };

  if (savedIndex === -1) {
    classRecap.push(result);
  } else {
    // Tanggal penyelesaian yang pertama tetap dipakai
    classRecap[savedIndex] = { ...result, completionDate: classRecap[savedIndex].completionDate };
  }
}


// ---------- 2. NAVIGASI HALAMAN ----------

// Fungsi yang dijalankan setiap kali sebuah halaman dibuka.
// Nama halaman = teks setelah tanda # di alamat browser.
const PAGES = {
  landing: () => {},
  setup: resetSetupPage,
  map: showMissionMap,
  "mission-1": () => openMission(1),
  "mission-2": () => openMission(2),
  "mission-3": () => openMission(3),
  "mission-4": () => openMission(4),
  final: showFinalPage,
  recap: showRecapPage
};

// Menampilkan satu halaman dan menyembunyikan halaman lainnya
function showCurrentPage() {
  let pageName = location.hash.slice(1);

  if (!(pageName in PAGES)) {
    pageName = "landing";
  }

  const player = getActivePlayer();
  const mission = MISSIONS.find(mission => pageName === "mission-" + mission.id);
  const isGamePage = pageName === "map" || pageName === "final" || Boolean(mission);

  // Peta, misi, dan halaman akhir hanya bisa dibuka jika sudah ada pemain aktif
  if (isGamePage && !player) {
    location.replace("#setup");
    return;
  }

  // Misi terkunci tidak bisa dibuka, walaupun alamatnya diketik langsung
  if (mission && getMissionProgress(player, mission.id).status === "locked") {
    location.replace("#map");
    showLockedMessage();
    return;
  }

  // Halaman akhir baru terbuka setelah semua misi selesai
  if (pageName === "final" && !hasFinishedAllMissions(player)) {
    location.replace("#map");
    showMascotMessage("Selesaikan semua misi dulu untuk membuka halaman juara!");
    return;
  }

  // Kosongkan area cetak. Final Page dan Rekap Kelas akan mengisinya lagi.
  setPrintArea("");

  // Tutup modal yang masih terbuka saat pemain berpindah halaman
  document.querySelectorAll(".modal.show").forEach(modal => bootstrap.Modal.getInstance(modal).hide());

  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("d-none", page.id !== "page-" + pageName);
  });

  document.getElementById("gameHeader").classList.toggle("d-none", !isGamePage);
  if (isGamePage) {
    updateGameHeader(pageName === "map");
  }

  PAGES[pageName]();
  window.scrollTo(0, 0);
}


// ---------- 3. HALAMAN PLAYER SETUP ----------

const setupForm = document.getElementById("setupForm");
const nameInput = document.getElementById("playerName");
const nameCounter = document.getElementById("nameCounter");
const nameError = document.getElementById("nameError");
const avatarList = document.getElementById("avatarList");
const avatarError = document.getElementById("avatarError");

// Membuat kartu pilihan avatar dari data AVATARS
function renderAvatarCards() {
  avatarList.innerHTML = AVATARS.map(avatar => `
    <div>
      <input type="radio" class="btn-check" name="avatar" id="${avatar.id}" value="${avatar.id}">
      <label class="avatar-card" for="${avatar.id}">
        <i class="bi bi-check-lg avatar-check"></i>
        <img src="${avatar.image}" alt="">
        ${avatar.label}
      </label>
    </div>
  `).join("");
}

function getAvatar(avatarId) {
  return AVATARS.find(avatar => avatar.id === avatarId);
}

// Avatar yang sedang dipilih di form (undefined jika belum memilih)
function getSelectedAvatar() {
  return getAvatar(new FormData(setupForm).get("avatar"));
}

// Mengembalikan pesan kesalahan nama, atau teks kosong jika nama sudah benar
function getNameError(name) {
  if (name === "") {
    return "Ups! Tulis dulu nama panggilanmu, ya.";
  }
  if (name.length > MAX_NAME_LENGTH) {
    return `Wah, namanya kepanjangan! Maksimal ${MAX_NAME_LENGTH} huruf, ya.`;
  }
  return "";
}

function showNameError(message) {
  nameError.textContent = message;
  nameInput.classList.toggle("is-wrong", message !== "");
}

// Memperbarui kartu "Halo, ...!" sesuai nama dan avatar yang dipilih
function updatePreview() {
  const name = nameInput.value.trim();
  const avatar = getSelectedAvatar();
  const previewAvatar = document.getElementById("previewAvatar");

  document.getElementById("previewName").textContent = name || "Petualang";
  document.getElementById("previewEmpty").classList.toggle("d-none", Boolean(avatar));
  previewAvatar.classList.toggle("d-none", !avatar);

  if (avatar) {
    previewAvatar.src = avatar.image;
    previewAvatar.alt = avatar.label;
  }
}

// Mengosongkan form supaya siap dipakai pemain berikutnya
function resetSetupPage() {
  setupForm.reset();
  showNameError("");
  avatarError.textContent = "";
  nameCounter.textContent = `0/${MAX_NAME_LENGTH}`;
  updatePreview();
}

// Saat anak mengetik nama
nameInput.addEventListener("input", () => {
  const name = nameInput.value.trim();
  nameCounter.textContent = `${name.length}/${MAX_NAME_LENGTH}`;

  // Saat mengetik, cukup ingatkan kalau kepanjangan.
  // Nama kosong baru diperiksa ketika tombol MULAI MISI! diklik.
  showNameError(name === "" ? "" : getNameError(name));
  updatePreview();
});

// Saat anak memilih avatar
avatarList.addEventListener("change", () => {
  avatarError.textContent = "";
  updatePreview();
});

// Saat tombol MULAI MISI! diklik
setupForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const avatar = getSelectedAvatar();
  const nameMessage = getNameError(name);

  showNameError(nameMessage);
  avatarError.textContent = avatar ? "" : "Pilih dulu avatar kesukaanmu, ya!";

  // Arahkan anak ke bagian pertama yang masih perlu diperbaiki
  if (nameMessage) {
    nameInput.focus();
    return;
  }
  if (!avatar) {
    avatarList.querySelector("input").focus();
    return;
  }

  createPlayer(name, avatar.id);
  location.hash = "map";
});


// ---------- 4. HEADER PERMAINAN ----------

// Mengisi header dengan data pemain aktif.
// Di peta: ada sapaan dan progress. Di halaman misi: lebih ringkas, dengan tombol kembali.
function updateGameHeader(isMapPage) {
  const player = getActivePlayer();
  const avatar = getAvatar(player.avatarId);
  const headerAvatar = document.getElementById("headerAvatar");
  const progressBar = document.getElementById("progressBar");
  const completedCount = countCompletedMissions(player);
  const progress = completedCount / MISSIONS.length * 100;

  headerAvatar.src = avatar.image;
  headerAvatar.alt = avatar.label;
  document.getElementById("headerName").textContent = isMapPage ? `Halo, ${player.name}!` : player.name;
  document.getElementById("headerMessage").textContent = isMapPage ? PROGRESS_MESSAGES[completedCount] : "";
  document.getElementById("headerStars").textContent = `${countStars(player)}/${MAX_STARS}`;

  document.getElementById("progressText").textContent = `Progress: ${progress}%`;
  progressBar.style.width = `${progress}%`;
  progressBar.parentElement.setAttribute("aria-valuenow", progress);

  document.getElementById("headerBack").classList.toggle("d-none", isMapPage);
  document.getElementById("headerProgress").classList.toggle("d-none", !isMapPage);
}


// Mengambil satu pesan secara acak dari daftar pesan
function pickRandom(messages) {
  return messages[Math.floor(Math.random() * messages.length)];
}


// ---------- 5. HALAMAN MISSION MAP ----------

const missionList = document.getElementById("missionList");

// Tulisan dan ikon untuk setiap status misi
const STATUS_LABELS = {
  locked: { text: "Terkunci", icon: "bi-lock-fill" },
  available: { text: "Ayo mulai!", icon: "bi-play-fill" },
  completed: { text: "Selesai", icon: "bi-check-lg" }
};

// Menggambar empat pulau misi sesuai progres pemain aktif
function showMissionMap() {
  const player = getActivePlayer();

  missionList.innerHTML = MISSIONS.map(mission => {
    const { status, stars } = getMissionProgress(player, mission.id);
    const label = STATUS_LABELS[status];
    const isPlayerHere = mission.id === player.currentMission;

    return `
      <li>
        <a href="#mission-${mission.id}" class="location location-${mission.id} is-${status}" ${status === "locked" ? 'aria-disabled="true"' : ""}>
          <span class="location-art">
            <img class="location-island" src="${mission.image}" alt="">
            <i class="bi ${label.icon} location-badge"></i>
            ${isPlayerHere ? `
              <span class="location-boat">
                <img src="assets/images/boat.svg" alt="">
                <img src="${getAvatar(player.avatarId).image}" alt="Kamu ada di sini">
              </span>` : ""}
          </span>
          <span class="location-info">
            <span class="location-number">Misi ${mission.id}</span>
            <strong>${mission.title}</strong>
            <span>${mission.description}</span>
            <span class="location-status">
              ${label.text}
              ${status === "completed" ? `<i class="bi bi-star-fill"></i> ${stars}` : ""}
            </span>
          </span>
        </a>
      </li>
    `;
  }).join("");

  document.getElementById("mapFinalLink").classList.toggle("d-none", !hasFinishedAllMissions(player));

  // Jalur menjadi kuning jika misi asalnya sudah selesai
  document.querySelectorAll(".map-route path").forEach(path => {
    const missionId = Number(path.dataset.fromMission);
    path.classList.toggle("is-open", getMissionProgress(player, missionId).status === "completed");
  });
}

// Menampilkan pesan maskot di bagian bawah layar
function showMascotMessage(message) {
  document.getElementById("mascotToastText").textContent = message;
  bootstrap.Toast.getOrCreateInstance("#mascotToast").show();
}

function showLockedMessage() {
  showMascotMessage(pickRandom(LOCKED_MESSAGES));
}

// Misi terkunci tidak dibuka, cukup bergoyang dan memunculkan pesan
missionList.addEventListener("click", event => {
  const lockedLocation = event.target.closest(".is-locked");

  if (lockedLocation) {
    event.preventDefault();
    lockedLocation.classList.add("is-shaking");
    showLockedMessage();
  }
});

missionList.addEventListener("animationend", event => {
  event.target.classList.remove("is-shaking");
});


// Mencatat misi yang sedang dibuka, lalu menampilkan isinya
function openMission(missionId) {
  getActivePlayer().currentMission = missionId;
  saveGameState();

  // Pesan "misi terkunci" dari peta tidak perlu ikut ke halaman misi
  bootstrap.Toast.getOrCreateInstance("#mascotToast").hide();

  if (missionId === 1) {
    showQuizIntro();
  } else if (missionId === 2) {
    showDetectiveIntro();
  } else if (missionId === 3) {
    showPosterMission();
  } else {
    showChampionIntro();
  }
}

// Setiap misi terdiri dari beberapa langkah (.mission-step).
// Fungsi ini menampilkan satu langkah dan menyembunyikan langkah lain di misi yang sama.
function showMissionStep(stepId) {
  const activeStep = document.getElementById(stepId);

  activeStep.closest(".page").querySelectorAll(".mission-step").forEach(step => {
    step.classList.toggle("d-none", step !== activeStep);
  });
  window.scrollTo(0, 0);
}

// Teks nilai terbaik di halaman pembuka, kosong jika misi belum pernah selesai
function getBestScoreText(missionId) {
  const mission = getMissionProgress(getActivePlayer(), missionId);
  return mission.status === "completed" ? `Nilai terbaikmu: ${mission.score}. Ayo pecahkan rekormu!` : "";
}

// Menghitung nilai dan bintang, menyimpannya, lalu menampilkan halaman hasil.
// Dipakai bersama oleh semua misi yang punya nilai benar dan salah.
// extraData = data tambahan yang ikut disimpan, misalnya daftar jawaban (boleh kosong).
function showMissionResult(missionId, stepId, correct, wrong, extraData = {}) {
  const player = getActivePlayer();
  const { pointsPerItem, minScoreForStar, messages } = MISSION_SCORING[missionId];
  const score = correct * pointsPerItem;
  const stars = score >= minScoreForStar ? 1 : 0;

  completeMission(missionId, { stars, score, correct, wrong, ...extraData });
  updateGameHeader(false);

  const bestScore = getMissionProgress(player, missionId).score;
  const isLastMission = missionId === MISSIONS.length;
  let note = isLastMission
    ? "Semua misi selesai! Halaman juara sudah terbuka."
    : `Misi ${missionId} selesai! Misi ${missionId + 1} sudah terbuka di peta.`;
  if (bestScore > score) {
    note = `Nilai terbaikmu tetap ${bestScore}. Hebat, kamu mau berlatih lagi!`;
  } else if (stars === 0) {
    note += ` Mau dapat bintang? Ulangi misi dan raih skor ${minScoreForStar}.`;
  }

  document.getElementById(stepId).innerHTML = `
    <div class="star-show">
      <i class="bi ${stars > 0 ? "bi-star-fill" : "bi-star"}"></i>
      ${"<span></span>".repeat(8)}
    </div>
    <h1>${messages.find(message => score >= message.minScore).text}</h1>
    <p class="result-player"></p>
    <ul class="result-numbers">
      <li class="result-score"><strong>${score}</strong> Skor</li>
      <li class="result-correct"><strong>${correct}</strong> Benar</li>
      <li class="result-wrong"><strong>${wrong}</strong> Salah</li>
      <li class="result-stars"><strong>${stars}</strong> Bintang</li>
    </ul>
    <p class="result-note">${note}</p>
    <div class="step-buttons">
      <button type="button" class="btn btn-game btn-game-white" data-action="review">LIHAT PEMBAHASAN</button>
      <button type="button" class="btn btn-game btn-game-white" data-action="retry">ULANGI MISI</button>
      <a href="#map" class="btn btn-game ${isLastMission ? "btn-game-white" : "btn-game-blue"}">KEMBALI KE PETA MISI</a>
      ${isLastMission ? `<a href="#final" class="btn btn-game btn-game-blue"><i class="bi bi-trophy-fill"></i> HALAMAN JUARA</a>` : ""}
    </div>
  `;

  // Nama diisi lewat textContent supaya aman, apa pun yang diketik pemain
  document.querySelector(`#${stepId} .result-player`).textContent = `Hasil petualangan ${player.name}`;
  showMissionStep(stepId);
}

// Membuat daftar pembahasan soal beserta jawaban pemain (Misi 1 dan Misi 4).
// Pilihan jawaban boleh berupa teks biasa atau objek yang punya text.
function renderReviewList(listId, questions, answers) {
  const getText = option => option.text || option;

  document.getElementById(listId).innerHTML = questions.map((question, index) => {
    const isCorrect = answers[index] === question.correctIndex;

    return `
      <li class="${isCorrect ? "is-correct" : "is-incorrect"}">
        <strong>${index + 1}. ${question.question}</strong>
        <span><i class="bi ${isCorrect ? "bi-check-lg" : "bi-x-lg"}"></i> Jawabanmu: ${getText(question.options[answers[index]])}</span>
        ${isCorrect ? "" : `<span><i class="bi bi-check-lg"></i> Jawaban benar: ${getText(question.options[question.correctIndex])}</span>`}
        <span>${question.explanation}</span>
      </li>
    `;
  }).join("");
}

// Menghubungkan tombol LIHAT PEMBAHASAN dan ULANGI MISI di halaman hasil
function connectResultButtons(stepId, showReview, restartMission) {
  document.getElementById(stepId).addEventListener("click", event => {
    const action = event.target.dataset.action;

    if (action === "review") {
      showReview();
    } else if (action === "retry") {
      restartMission();
    }
  });
}


// ---------- 6. MISI 1: QUIZ KENALI MICROSOFT WORD ----------

const OPTION_LETTERS = ["A", "B", "C", "D"];
const quizOptions = document.getElementById("quizOptions");
const quizHint = document.getElementById("quizHint");
const quizNext = document.getElementById("quizNext");

let quizIndex = 0;    // nomor urut soal yang sedang tampil, dihitung dari 0
let quizAnswers = []; // pilihan pemain untuk setiap soal, misalnya [1, 0, 2]

// Langkah 1: sapaan Wordy
function showQuizIntro() {
  document.getElementById("quizBestScore").textContent = getBestScoreText(1);
  showMissionStep("quizIntro");
}

function startQuiz() {
  quizIndex = 0;
  quizAnswers = [];
  showMissionStep("quizQuestion");
  showQuestion();
}

// Langkah 2: menampilkan soal nomor quizIndex
function showQuestion() {
  const question = QUIZ_QUESTIONS[quizIndex];
  const questionNumber = quizIndex + 1;
  const progressBar = document.getElementById("quizProgressBar");

  document.getElementById("quizNumber").textContent = `Pertanyaan ${questionNumber}/${QUIZ_QUESTIONS.length}`;
  progressBar.style.width = `${questionNumber / QUIZ_QUESTIONS.length * 100}%`;
  progressBar.parentElement.setAttribute("aria-valuenow", questionNumber);

  document.getElementById("quizIcon").className = `bi ${question.icon}`;
  document.getElementById("quizText").textContent = question.question;

  quizOptions.innerHTML = question.options.map((option, index) => `
    <button type="button" class="quiz-option" data-option="${index}">
      <span class="option-letter">${OPTION_LETTERS[index]}</span>
      <span>${option}</span>
    </button>
  `).join("");

  quizHint.textContent = "";
  document.getElementById("quizHelp").classList.remove("d-none");
  document.getElementById("quizFeedback").classList.add("d-none");
  window.scrollTo(0, 0);
}

// Memeriksa jawaban, mengunci pilihan, lalu menampilkan penjelasan
function answerQuestion(selectedIndex) {
  const question = QUIZ_QUESTIONS[quizIndex];
  const isCorrect = selectedIndex === question.correctIndex;
  const optionButtons = quizOptions.querySelectorAll(".quiz-option");
  const feedback = document.getElementById("quizFeedback");

  // Setiap soal hanya boleh dijawab satu kali
  if (quizAnswers[quizIndex] !== undefined) {
    return;
  }
  quizAnswers[quizIndex] = selectedIndex;

  optionButtons.forEach(button => button.disabled = true);
  markOption(optionButtons[question.correctIndex], "is-correct", isCorrect ? "bi-star-fill" : "bi-check-lg");
  if (!isCorrect) {
    markOption(optionButtons[selectedIndex], "is-incorrect", "bi-x-lg");
  }

  feedback.classList.remove("d-none");
  feedback.classList.toggle("is-correct", isCorrect);
  document.getElementById("quizFeedbackIcon").className = isCorrect ? "bi bi-star-fill" : "bi bi-lightbulb-fill";
  document.getElementById("quizFeedbackTitle").textContent =
    isCorrect ? "Hebat! Jawabanmu benar!" : "Hampir benar! Yuk pelajari lagi.";
  document.getElementById("quizFeedbackText").textContent = question.explanation;
  document.getElementById("quizHelp").classList.add("d-none");

  quizNext.focus({ preventScroll: true });
  feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Memberi warna dan ikon pada kartu jawaban
function markOption(optionButton, className, icon) {
  optionButton.classList.add(className);
  optionButton.insertAdjacentHTML("beforeend", `<i class="bi ${icon} option-mark"></i>`);
}

// Pindah ke soal berikutnya, atau ke hasil jika semua soal sudah dijawab
function goToNextQuestion() {
  quizIndex++;

  if (quizIndex < QUIZ_QUESTIONS.length) {
    showQuestion();
  } else {
    const correct = QUIZ_QUESTIONS.filter((question, index) => quizAnswers[index] === question.correctIndex).length;
    showMissionResult(1, "quizResult", correct, QUIZ_QUESTIONS.length - correct);
  }
}

// Langkah 4: pembahasan semua soal beserta jawaban pemain
function showQuizReview() {
  renderReviewList("reviewList", QUIZ_QUESTIONS, quizAnswers);
  showMissionStep("quizReview");
}

quizOptions.addEventListener("click", event => {
  const optionButton = event.target.closest(".quiz-option");

  if (optionButton) {
    answerQuestion(Number(optionButton.dataset.option));
  }
});

document.getElementById("quizHintButton").addEventListener("click", () => {
  quizHint.textContent = QUIZ_QUESTIONS[quizIndex].hint;
});

quizNext.addEventListener("click", goToNextQuestion);
document.getElementById("quizStart").addEventListener("click", startQuiz);
connectResultButtons("quizResult", showQuizReview, startQuiz);
document.getElementById("quizBackToResult").addEventListener("click", () => showMissionStep("quizResult"));


// ---------- 7. MISI 2: TANTANGAN DETEKTIF WORD ----------

// Alur setiap kasus:
// 1. inspectPart() - pemain mencari bagian dokumen yang salah dengan mengkliknya
// 2. useTool()     - pemain memilih alat untuk memperbaikinya (ini yang dinilai)

const caseDocument = document.getElementById("caseDocument");
const caseTools = document.getElementById("caseTools");
const caseNext = document.getElementById("caseNext");

let caseIndex = 0;        // kasus yang sedang diselidiki, dihitung dari 0
let caseAnswers = [];     // alat yang dipilih pemain untuk setiap kasus
let isSuspectFound = false; // apakah bagian yang salah sudah ditemukan
let wrongClicks = 0;      // berapa kali pemain mengklik bagian yang tidak bermasalah

// Langkah 1: cerita pembuka
function showDetectiveIntro() {
  document.getElementById("detectiveBestScore").textContent = getBestScoreText(2);
  showMissionStep("detectiveIntro");
}

function startInvestigation() {
  caseIndex = 0;
  caseAnswers = [];
  showMissionStep("detectiveCase");
  showCase();
}

// Mengubah satu bagian dokumen dari data.js menjadi HTML
function renderPartContent(part) {
  if (part.type === "list") {
    return `<ul>${part.items.map(item => `<li>${item}</li>`).join("")}</ul>`;
  }
  if (part.type === "table") {
    return `<table>${part.rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</table>`;
  }
  if (part.type === "paragraph") {
    return part.sentences.map(sentence => `<span>${sentence}</span>`).join(" ");
  }
  return part.text;
}

// Menggambar dokumen seperti halaman Word.
// suspectLook = tampilan bagian yang bermasalah, "" berarti sudah rapi.
function renderDocument(detectiveCase, suspectLook) {
  const parts = detectiveCase.parts.map((part, index) => {
    const look = index === detectiveCase.suspectIndex ? suspectLook : part.look || "";
    return `<div class="doc-part doc-${part.type} ${look}" data-part="${index}">${renderPartContent(part)}</div>`;
  }).join("");

  return `
    <div class="word-bar"><i class="bi bi-file-earmark-text-fill"></i> ${detectiveCase.fileName}</div>
    <div class="word-ruler"></div>
    <div class="word-paper">${parts}</div>
  `;
}

// Mengganti ucapan Detektif Miko
function setDetectiveTalk(title, text) {
  document.getElementById("caseTalkTitle").textContent = title;
  document.getElementById("caseTalkText").textContent = text;
}

// Lencana kasus di bagian atas: benar, salah, atau belum dikerjakan
function updateCaseBadges() {
  document.getElementById("caseBadges").innerHTML = DETECTIVE_CASES.map((detectiveCase, index) => {
    const answer = caseAnswers[index];
    let className = index === caseIndex ? "is-current" : "";
    let content = index + 1;

    if (answer !== undefined) {
      const isCorrect = answer === detectiveCase.correctIndex;
      className = isCorrect ? "is-correct" : "is-incorrect";
      content = `<i class="bi ${isCorrect ? "bi-check-lg" : "bi-x-lg"}"></i>`;
    }
    return `<li class="${className}">${content}</li>`;
  }).join("");
}

// Langkah 2: menampilkan kasus nomor caseIndex
function showCase() {
  const detectiveCase = DETECTIVE_CASES[caseIndex];

  isSuspectFound = false;
  wrongClicks = 0;

  document.getElementById("caseNumber").textContent = `Kasus ${caseIndex + 1}/${DETECTIVE_CASES.length}:`;
  document.getElementById("caseTitle").textContent = detectiveCase.title;
  updateCaseBadges();
  setDetectiveTalk("Cari kesalahannya!", detectiveCase.clue);

  caseDocument.innerHTML = renderDocument(detectiveCase, detectiveCase.problemLook);
  caseDocument.classList.add("is-searching");
  // Setiap bagian dokumen bisa diklik, atau dipilih dengan Tab lalu Enter
  caseDocument.querySelectorAll(".doc-part").forEach(part => {
    part.tabIndex = 0;
    part.setAttribute("role", "button");
  });

  caseTools.innerHTML = `
    <p class="tools-waiting">
      <img src="assets/images/magnifier.svg" alt="">
      Temukan dulu bagian yang salah. Setelah itu, kotak alat akan terbuka!
    </p>
  `;
  caseNext.classList.add("d-none");
  window.scrollTo(0, 0);
}

// Pemain menyelidiki satu bagian dokumen
function inspectPart(part) {
  const detectiveCase = DETECTIVE_CASES[caseIndex];
  const suspect = caseDocument.querySelector(`[data-part="${detectiveCase.suspectIndex}"]`);

  if (isSuspectFound) {
    return;
  }

  if (part !== suspect) {
    wrongClicks++;
    part.classList.add("is-shaking");
    setDetectiveTalk(pickRandom(WRONG_SPOT_MESSAGES), detectiveCase.clue);
    // Setelah dua kali meleset, bagian yang salah diberi tanda berkedip
    suspect.classList.toggle("is-hinted", wrongClicks >= 2);
    return;
  }

  isSuspectFound = true;
  caseDocument.classList.remove("is-searching");
  caseDocument.querySelectorAll(".doc-part").forEach(docPart => {
    docPart.removeAttribute("tabindex");
    docPart.removeAttribute("role");
  });
  suspect.classList.remove("is-hinted");
  suspect.classList.add("is-found");

  setDetectiveTalk("Ketemu!", detectiveCase.question);
  caseTools.innerHTML = detectiveCase.options.map((option, index) => `
    <button type="button" class="quiz-option" data-option="${index}">
      <i class="bi ${option.icon} tool-icon"></i>
      <span>${option.text}</span>
    </button>
  `).join("");
}

// Pemain memakai satu alat. Dokumen langsung berubah sesuai alat yang dipilih.
function useTool(selectedIndex) {
  const detectiveCase = DETECTIVE_CASES[caseIndex];
  const isCorrect = selectedIndex === detectiveCase.correctIndex;
  const correctOption = detectiveCase.options[detectiveCase.correctIndex];
  const toolButtons = caseTools.querySelectorAll(".quiz-option");
  const suspect = caseDocument.querySelector(".is-found");
  const isLastCase = caseIndex === DETECTIVE_CASES.length - 1;

  // Setiap kasus hanya dinilai satu kali
  if (caseAnswers[caseIndex] !== undefined) {
    return;
  }
  caseAnswers[caseIndex] = selectedIndex;

  toolButtons.forEach(button => button.disabled = true);
  markOption(toolButtons[detectiveCase.correctIndex], "is-correct", isCorrect ? "bi-star-fill" : "bi-check-lg");
  if (!isCorrect) {
    markOption(toolButtons[selectedIndex], "is-incorrect", "bi-x-lg");
  }

  // Ganti tampilan bagian yang bermasalah
  const partType = detectiveCase.parts[detectiveCase.suspectIndex].type;
  const newLook = detectiveCase.options[selectedIndex].look;
  suspect.className = `doc-part doc-${partType} is-found ${newLook} ${isCorrect ? "is-fixed" : ""}`;

  if (isCorrect) {
    caseDocument.querySelector(".word-paper").insertAdjacentHTML("beforeend", `<span class="case-stamp">BERES!</span>`);
    setDetectiveTalk("Kasus terpecahkan!", detectiveCase.explanation);
  } else {
    setDetectiveTalk("Belum tepat, tapi kita jadi tahu!", `${detectiveCase.explanation} Jawabannya: ${correctOption.text}.`);
  }

  updateCaseBadges();
  caseNext.textContent = isLastCase ? "LIHAT HASIL" : "KASUS BERIKUTNYA";
  caseNext.classList.remove("d-none");
  caseNext.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Pindah ke kasus berikutnya, atau ke hasil jika semua kasus sudah selesai
function goToNextCase() {
  caseIndex++;

  if (caseIndex < DETECTIVE_CASES.length) {
    showCase();
  } else {
    const correct = DETECTIVE_CASES.filter((detectiveCase, index) => caseAnswers[index] === detectiveCase.correctIndex).length;
    showMissionResult(2, "detectiveResult", correct, DETECTIVE_CASES.length - correct);
  }
}

// Langkah 4: pembahasan dengan dokumen sebelum dan sesudah diperbaiki
function showDetectiveReview() {
  document.getElementById("caseReviewList").innerHTML = DETECTIVE_CASES.map((detectiveCase, index) => {
    const playerOption = detectiveCase.options[caseAnswers[index]];
    const correctOption = detectiveCase.options[detectiveCase.correctIndex];
    const isCorrect = playerOption === correctOption;

    return `
      <li class="${isCorrect ? "is-correct" : "is-incorrect"}">
        <strong>${index + 1}. ${detectiveCase.title}</strong>
        <span><i class="bi ${isCorrect ? "bi-check-lg" : "bi-x-lg"}"></i> Jawabanmu: ${playerOption.text}</span>
        ${isCorrect ? "" : `<span><i class="bi bi-check-lg"></i> Jawaban benar: ${correctOption.text}</span>`}
        <span>${detectiveCase.explanation}</span>
        <div class="case-compare">
          <div>Sebelum <div class="word-window">${renderDocument(detectiveCase, detectiveCase.problemLook)}</div></div>
          <div>Sesudah <div class="word-window">${renderDocument(detectiveCase, correctOption.look)}</div></div>
        </div>
      </li>
    `;
  }).join("");
  showMissionStep("detectiveReview");
}

caseDocument.addEventListener("click", event => {
  const part = event.target.closest(".doc-part");

  if (part) {
    inspectPart(part);
  }
});

caseDocument.addEventListener("keydown", event => {
  if (event.key === "Enter" && event.target.matches(".doc-part")) {
    inspectPart(event.target);
  }
});

caseDocument.addEventListener("animationend", event => {
  event.target.classList.remove("is-shaking");
});

caseTools.addEventListener("click", event => {
  const toolButton = event.target.closest(".quiz-option");

  if (toolButton) {
    useTool(Number(toolButton.dataset.option));
  }
});

caseNext.addEventListener("click", goToNextCase);
document.getElementById("detectiveStart").addEventListener("click", startInvestigation);
document.getElementById("detectiveBackToResult").addEventListener("click", () => showMissionStep("detectiveResult"));
connectResultButtons("detectiveResult", showDetectiveReview, startInvestigation);


// ---------- 8. MISI 3: PRAKTIK LANGSUNG DI MICROSOFT WORD ----------

// Murid membuat poster di Microsoft Word yang asli, bukan di game.
// Game hanya memberi tugas dan checklist. Bintang hanya keluar setelah guru
// memeriksa dokumennya dan menekan HASIL DITERIMA.
//
// Data tambahan yang disimpan di misi 3 milik setiap pemain:
// - checklist        : daftar id yang sudah dicentang
// - submissionStatus : "working" (dikerjakan) atau "submitted" (dikumpulkan)
// - validationStatus : "none", "revise" (perlu diperbaiki), atau "accepted" (diterima)

const posterChecklist = document.getElementById("posterChecklist");
const teacherConfirm = document.getElementById("teacherConfirm");
const teacherAccept = document.getElementById("teacherAccept");
const teacherRevise = document.getElementById("teacherRevise");

// Data misi 3 milik pemain aktif. Pemain baru mulai dengan checklist kosong.
function getPosterMission() {
  const mission = getMissionProgress(getActivePlayer(), 3);

  if (!mission.checklist) {
    Object.assign(mission, { checklist: [], submissionStatus: "working", validationStatus: "none" });
  }
  return mission;
}

// Mengubah sebagian data misi 3, lalu langsung menyimpannya
function updatePosterMission(changes) {
  Object.assign(getPosterMission(), changes);
  saveGameState();
}

// Mengisi lembar tugas, contoh poster, dan checklist dari data.js (cukup sekali)
function renderPosterTask() {
  const renderTile = item => `
    <li>
      <i class="bi ${item.icon} tool-icon"></i>
      <span><strong>${item.title}</strong>${item.text}</span>
    </li>
  `;
  const example = renderDocument(POSTER_EXAMPLE, "");

  document.getElementById("posterName").textContent = POSTER_PROJECT.name;
  document.getElementById("posterDescription").textContent = POSTER_PROJECT.description;
  document.getElementById("posterThumbnail").innerHTML = example;
  document.getElementById("posterExample").innerHTML = example;
  document.getElementById("posterContents").innerHTML = POSTER_PROJECT.contents.map(renderTile).join("");
  document.getElementById("posterFormats").innerHTML = POSTER_PROJECT.formats.map(renderTile).join("");
  document.getElementById("posterExtras").innerHTML = POSTER_PROJECT.extras.map(extra => `
    <li><i class="bi ${extra.icon}"></i> ${extra.text}</li>
  `).join("");

  posterChecklist.innerHTML = POSTER_CHECKLIST.map(item => `
    <label class="checklist-item">
      <input type="checkbox" value="${item.id}">
      <span>${item.text}</span>
    </label>
  `).join("");
}

// Membuka langkah yang sesuai dengan keadaan terakhir pemain
function showPosterMission() {
  const mission = getPosterMission();

  if (mission.validationStatus === "accepted") {
    showMissionStep("posterComplete");
  } else if (mission.submissionStatus === "submitted") {
    showMissionStep("posterWaiting");
  } else if (mission.checklist.length > 0 || mission.validationStatus === "revise") {
    showPosterTask();
  } else {
    showMissionStep("posterIntro");
  }
}

// Langkah 2: lembar tugas dengan centang milik pemain aktif
function showPosterTask() {
  const mission = getPosterMission();

  posterChecklist.querySelectorAll("input").forEach(checkbox => {
    checkbox.checked = mission.checklist.includes(checkbox.value);
  });
  document.getElementById("posterReviseMessage").classList.toggle("d-none", mission.validationStatus !== "revise");
  updateChecklistProgress();
  showMissionStep("posterTask");
}

// Memperbarui jumlah tugas, progress bar, dan tombol SAYA SUDAH SELESAI!
function updateChecklistProgress() {
  const doneCount = getPosterMission().checklist.length;
  const total = POSTER_CHECKLIST.length;
  const isAllDone = doneCount === total;
  const checklistBar = document.getElementById("checklistBar");

  document.getElementById("checklistCount").textContent = `${doneCount}/${total} selesai`;
  checklistBar.style.width = `${doneCount / total * 100}%`;
  checklistBar.parentElement.setAttribute("aria-valuemax", total);
  checklistBar.parentElement.setAttribute("aria-valuenow", doneCount);

  document.getElementById("posterSubmit").disabled = !isAllDone;
  document.getElementById("posterSubmitHint").classList.toggle("d-none", isAllDone);
}

// Mengisi ringkasan setiap kali modal VALIDASI GURU dibuka
function fillTeacherModal() {
  const { checklist } = getPosterMission();

  document.getElementById("teacherPlayerName").textContent = getActivePlayer().name;
  document.getElementById("teacherProjectName").textContent = POSTER_PROJECT.name;
  document.getElementById("teacherChecklistCount").textContent = `${checklist.length} dari ${POSTER_CHECKLIST.length} dicentang`;
  document.getElementById("teacherChecklist").innerHTML = POSTER_CHECKLIST.map(item => `
    <li><i class="bi ${checklist.includes(item.id) ? "bi-check-square-fill" : "bi-square"}"></i> ${item.text}</li>
  `).join("");

  // Guru harus mencentang pernyataan ini lagi untuk setiap pemeriksaan
  teacherConfirm.checked = false;
  updateTeacherButtons();
}

function updateTeacherButtons() {
  teacherAccept.disabled = !teacherConfirm.checked;
  teacherRevise.disabled = !teacherConfirm.checked;
}

function closeModal(modalId) {
  bootstrap.Modal.getOrCreateInstance("#" + modalId).hide();
}

document.getElementById("posterStart").addEventListener("click", showPosterTask);

// Mencentang atau membatalkan centang
posterChecklist.addEventListener("change", () => {
  const checkedBoxes = posterChecklist.querySelectorAll("input:checked");

  updatePosterMission({ checklist: Array.from(checkedBoxes, checkbox => checkbox.value) });
  updateChecklistProgress();
});

// SAYA SUDAH SELESAI! -> tanya dulu apakah sudah yakin
document.getElementById("posterChecklistForm").addEventListener("submit", event => {
  event.preventDefault();
  bootstrap.Modal.getOrCreateInstance("#submitModal").show();
});

// SUDAH, MINTA GURU MEMERIKSA
document.getElementById("posterConfirmSubmit").addEventListener("click", () => {
  updatePosterMission({ submissionStatus: "submitted", validationStatus: "none" });
  closeModal("submitModal");
  showMissionStep("posterWaiting");
});

// Batal mengumpulkan, misalnya karena masih ada yang ingin diperbaiki
document.getElementById("posterBackToTask").addEventListener("click", () => {
  updatePosterMission({ submissionStatus: "working" });
  showPosterTask();
});

document.getElementById("teacherModal").addEventListener("show.bs.modal", fillTeacherModal);
teacherConfirm.addEventListener("change", updateTeacherButtons);

// HASIL DITERIMA: misi selesai, dapat bintang, dan Misi 4 terbuka
teacherAccept.addEventListener("click", () => {
  updatePosterMission({ validationStatus: "accepted" });
  completeMission(3, { stars: POSTER_STARS });
  updateGameHeader(false);
  closeModal("teacherModal");
  showMissionStep("posterComplete");
});

// PERLU DIPERBAIKI: tanpa bintang, pemain kembali ke lembar tugas
teacherRevise.addEventListener("click", () => {
  updatePosterMission({ submissionStatus: "working", validationStatus: "revise" });
  closeModal("teacherModal");
  showPosterTask();
});


// ---------- 9. MISI 4: WORD CHAMPION CHALLENGE ----------

const challengeOptions = document.getElementById("challengeOptions");
const challengeCard = document.getElementById("challengeCard");
const challengeNext = document.getElementById("challengeNext");

let challengeIndex = 0;    // tantangan yang sedang tampil, dihitung dari 0
let challengeAnswers = []; // pilihan pemain untuk setiap tantangan

// Langkah 1: cerita pembuka
function showChampionIntro() {
  document.getElementById("championBestScore").textContent = getBestScoreText(4);
  showMissionStep("championIntro");
}

function startChampionChallenge() {
  challengeIndex = 0;
  challengeAnswers = [];
  showMissionStep("championChallenge");
  showChallenge();
}

// Jalan menuju trofi: setiap jawaban menjadi satu langkah
function updateTrophyRoad() {
  const steps = CHAMPION_CHALLENGES.map((challenge, index) => {
    const answer = challengeAnswers[index];

    if (answer === undefined) {
      return `<li class="${index === challengeIndex ? "is-current" : ""}">${index + 1}</li>`;
    }
    return answer === challenge.correctIndex
      ? `<li class="is-correct"><i class="bi bi-star-fill"></i></li>`
      : `<li class="is-incorrect"><i class="bi bi-x-lg"></i></li>`;
  });
  const isFinished = challengeAnswers.length === CHAMPION_CHALLENGES.length;

  document.getElementById("trophyRoad").innerHTML =
    steps.join("") + `<li class="road-trophy ${isFinished ? "is-reached" : ""}"><i class="bi bi-trophy-fill"></i></li>`;
}

// Mengatur tulisan di layar laptop
function setLaptopScreen(look, note) {
  const { text } = CHAMPION_CHALLENGES[challengeIndex].screen;

  document.getElementById("challengeText").className = `doc-part doc-title ${look}`;
  document.getElementById("challengeText").textContent = text;
  document.getElementById("challengeNote").textContent = note || "";
}

// Langkah 2: menampilkan kartu tantangan nomor challengeIndex
function showChallenge() {
  const { question, screen, options } = CHAMPION_CHALLENGES[challengeIndex];

  // Setiap tantangan punya warna sendiri: .challenge-1 sampai .challenge-5
  challengeCard.className = `challenge-card challenge-${challengeIndex + 1}`;
  document.getElementById("challengeNumber").textContent = `Tantangan ${challengeIndex + 1}/${CHAMPION_CHALLENGES.length}`;
  document.getElementById("challengeQuestion").textContent = question;
  document.getElementById("challengeIcon").className = `bi ${screen.icon}`;
  document.getElementById("challengeFeedback").classList.add("d-none");
  setLaptopScreen(screen.before, screen.noteBefore);
  updateTrophyRoad();

  challengeOptions.innerHTML = options.map((option, index) => `
    <button type="button" class="quiz-option challenge-option" data-option="${index}">
      ${option.icon
        ? `<i class="bi ${option.icon} option-picture"></i>`
        : `<span class="option-picture ${option.sample}">Abc</span>`}
      <span>${option.text}</span>
    </button>
  `).join("");
  window.scrollTo(0, 0);
}

// Memeriksa jawaban, lalu layar laptop memperagakan jawaban yang benar
function answerChallenge(selectedIndex) {
  const { screen, options, correctIndex, explanation } = CHAMPION_CHALLENGES[challengeIndex];
  const isCorrect = selectedIndex === correctIndex;
  const isLastChallenge = challengeIndex === CHAMPION_CHALLENGES.length - 1;
  const optionButtons = challengeOptions.querySelectorAll(".quiz-option");

  // Setiap tantangan hanya boleh dijawab satu kali
  if (challengeAnswers[challengeIndex] !== undefined) {
    return;
  }
  challengeAnswers[challengeIndex] = selectedIndex;

  optionButtons.forEach(button => button.disabled = true);
  markOption(optionButtons[correctIndex], "is-correct", isCorrect ? "bi-star-fill" : "bi-check-lg");
  if (!isCorrect) {
    markOption(optionButtons[selectedIndex], "is-incorrect", "bi-x-lg");
  }

  challengeCard.classList.add(isCorrect ? "is-correct" : "is-incorrect");
  setLaptopScreen(screen.after, screen.noteAfter);
  updateTrophyRoad();

  document.getElementById("challengeFeedbackTitle").textContent =
    isCorrect ? "Hebat, calon juara!" : `Belum tepat. Jawabannya: ${options[correctIndex].text}.`;
  document.getElementById("challengeFeedbackText").textContent = explanation;
  document.getElementById("challengeFeedback").classList.remove("d-none");
  challengeNext.textContent = isLastChallenge ? "LIHAT HASIL" : "TANTANGAN BERIKUTNYA";
  challengeNext.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Pindah ke tantangan berikutnya, atau ke hasil jika semuanya sudah dijawab
function goToNextChallenge() {
  challengeIndex++;

  if (challengeIndex < CHAMPION_CHALLENGES.length) {
    showChallenge();
  } else {
    const correct = CHAMPION_CHALLENGES.filter((challenge, index) => challengeAnswers[index] === challenge.correctIndex).length;
    showMissionResult(4, "championResult", correct, CHAMPION_CHALLENGES.length - correct, { answers: challengeAnswers });
  }
}

// Langkah 4: pembahasan
function showChampionReview() {
  renderReviewList("championReviewList", CHAMPION_CHALLENGES, challengeAnswers);
  showMissionStep("championReview");
}

challengeOptions.addEventListener("click", event => {
  const optionButton = event.target.closest(".quiz-option");

  if (optionButton) {
    answerChallenge(Number(optionButton.dataset.option));
  }
});

challengeNext.addEventListener("click", goToNextChallenge);
document.getElementById("championStart").addEventListener("click", startChampionChallenge);
document.getElementById("championBackToResult").addEventListener("click", () => showMissionStep("championResult"));
connectResultButtons("championResult", showChampionReview, startChampionChallenge);


// ---------- 10. FINAL PAGE DAN SERTIFIKAT ----------

// Semua tampilan di bagian 10 dan 11 mengambil data dari satu catatan di
// gameState.classRecap (lihat saveToClassRecap di bagian 1).

const printArea = document.getElementById("printArea");
const MAX_TOTAL_SCORE = Object.keys(MISSION_SCORING).length * 100;

// Mengamankan nama pemain sebelum dimasukkan ke HTML
function escapeHtml(text) {
  const element = document.createElement("span");
  element.textContent = text;
  return element.innerHTML;
}

// Contoh hasil: 27 Desember 2026
function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

// Deretan 5 bintang, yang diperoleh berwarna penuh
function renderStars(totalStars) {
  return Array.from({ length: MAX_STARS }, (_, index) =>
    `<i class="bi ${index < totalStars ? "bi-star-fill" : "bi-star"}"></i>`
  ).join("");
}

function setPrintArea(html) {
  printArea.innerHTML = html;
}

// Menunggu semua gambar siap, lalu membuka dialog cetak browser
async function printContent(html) {
  setPrintArea(html);
  await Promise.all(Array.from(printArea.querySelectorAll("img"), image => image.decode().catch(() => {})));
  window.print();
}

// Kartu hasil pemain. Dipakai di Final Page dan di detail rekap.
function renderPlayerResult(result) {
  const avatar = getAvatar(result.avatar);

  const missions = result.missionResults.map(missionResult => {
    const mission = MISSIONS.find(mission => mission.id === missionResult.id);
    const score = missionResult.score === null ? "Diterima guru" : `Nilai ${missionResult.score}`;

    return `
      <li>
        <img src="${mission.image}" alt="">
        <span>${mission.title}</span>
        <strong>${score}</strong>
        <span><i class="bi bi-star-fill"></i> ${missionResult.stars}</span>
      </li>
    `;
  }).join("");

  return `
    <div class="result-profile">
      <img src="${avatar.image}" alt="${avatar.label}">
      <div>
        <strong class="result-name">${escapeHtml(result.name)}</strong>
        <span class="result-title">${result.achievementTitle}</span>
      </div>
      <dl>
        <div><dt>Bintang</dt><dd class="result-star-row">${renderStars(result.totalStars)} ${result.totalStars}/${MAX_STARS}</dd></div>
        <div><dt>Misi selesai</dt><dd>${result.missionResults.length}/${MISSIONS.length}</dd></div>
        <div><dt>Total nilai</dt><dd>${result.totalScore}/${MAX_TOTAL_SCORE}</dd></div>
      </dl>
    </div>
    <ul class="result-missions">${missions}</ul>
  `;
}

// Sertifikat A4 landscape. Ukurannya mengikuti lebar tempatnya,
// jadi bentuk di layar dan di kertas sama persis.
function renderCertificate(result) {
  return `
    <article class="certificate">
      <img class="certificate-frame" src="assets/images/certificate-frame.svg" alt="">
      <div class="certificate-content">
        <p class="certificate-type">Certificate of Achievement</p>
        <h2>MICROSOFT WORD JUNIOR CHAMPION</h2>
        <p>Diberikan kepada:</p>
        <p class="certificate-name ${result.name.length > 12 ? "is-long" : ""}">${escapeHtml(result.name)}</p>
        <p class="certificate-text">Atas keberhasilan menyelesaikan Junior Word Adventure dan menunjukkan kemampuan dasar menggunakan Microsoft Word.</p>
        <div class="certificate-award">
          <img src="${getAvatar(result.avatar).image}" alt="">
          <div>
            <span class="certificate-stars">${renderStars(result.totalStars)}</span>
            <span>${result.totalStars} dari ${MAX_STARS} bintang</span>
            <strong>${result.achievementTitle}</strong>
          </div>
        </div>
        <div class="certificate-footer">
          <div><strong>${formatDate(result.completionDate)}</strong><span>Tanggal penyelesaian</span></div>
          <div><strong></strong><span>Nama dan tanda tangan guru</span></div>
        </div>
      </div>
    </article>
  `;
}

// Potongan kertas berwarna yang jatuh dari atas layar
function renderConfetti() {
  const colors = ["#2563eb", "#facc15", "#7c3aed", "#16a34a", "#ec4899"];

  document.getElementById("confetti").innerHTML = Array.from({ length: 40 }, (_, index) => {
    const left = Math.random() * 100;
    const delay = Math.random() * 3;
    const duration = 3 + Math.random() * 3;
    return `<i style="left: ${left}%; background-color: ${colors[index % colors.length]}; animation-delay: ${delay}s; animation-duration: ${duration}s"></i>`;
  }).join("");
}

function getActiveResult() {
  return gameState.classRecap.find(result => result.playerId === gameState.activePlayerId);
}

function showFinalPage() {
  // Untuk pemain yang sudah selesai sebelum fitur rekap ada
  if (!getActiveResult()) {
    saveToClassRecap(getActivePlayer());
    saveGameState();
  }

  const result = getActiveResult();
  const certificate = renderCertificate(result);

  document.getElementById("finalResult").innerHTML = renderPlayerResult(result);
  document.getElementById("certificatePreview").innerHTML = certificate;
  setPrintArea(certificate);
  renderConfetti();
}

// Hasil pemain sudah aman di rekap kelas, jadi data permainannya bisa dibersihkan
function startNextPlayer() {
  gameState.players = gameState.players.filter(player => player.id !== gameState.activePlayerId);
  gameState.activePlayerId = null;
  saveGameState();
  location.hash = "setup";
}

document.getElementById("printCertificate").addEventListener("click", () => {
  printContent(renderCertificate(getActiveResult()));
});
document.getElementById("nextPlayer").addEventListener("click", startNextPlayer);


// ---------- 11. REKAP KELAS ----------

const recapTable = document.getElementById("recapTable");
let detailResult = null; // catatan pemain yang sedang dibuka di modal detail

// Tabel rekap. Kolom tombol detail tidak ikut dicetak.
function renderRecapTable(isForPrint) {
  const rows = gameState.classRecap.map((result, index) => `
    <tr>
      <td>${index + 1}</td>
      <td class="recap-name">${escapeHtml(result.name)}</td>
      <td><img src="${getAvatar(result.avatar).image}" alt="${getAvatar(result.avatar).label}"></td>
      <td>${result.missionResults.length}/${MISSIONS.length}</td>
      <td>${result.totalStars}/${MAX_STARS}</td>
      <td>${result.achievementTitle}</td>
      <td>Selesai, ${formatDate(result.completionDate)}</td>
      ${isForPrint ? "" : `<td><button type="button" class="btn-detail" data-player-id="${result.playerId}">Lihat Detail</button></td>`}
    </tr>
  `).join("");

  return `
    <table class="recap-table">
      <thead>
        <tr>
          <th>No.</th><th>Nama</th><th>Avatar</th><th>Misi selesai</th><th>Bintang</th><th>Gelar</th><th>Status</th>
          ${isForPrint ? "" : "<th>Detail</th>"}
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderRecapForPrint() {
  return `
    <div class="recap-print">
      <h1>Rekap Kelas Junior Word Adventure</h1>
      <p>Dicetak pada ${formatDate(new Date())}. Jumlah pemain: ${gameState.classRecap.length}.</p>
      ${renderRecapTable(true)}
    </div>
  `;
}

function showRecapPage() {
  const player = getActivePlayer();
  const recapBack = document.getElementById("recapBack");
  const isEmpty = gameState.classRecap.length === 0;

  // Jika ada yang sedang bermain, tombol kembali mengarah ke permainannya
  recapBack.href = player ? "#map" : "#landing";
  recapBack.textContent = player ? `Kembali ke permainan ${player.name}` : "Kembali ke halaman awal";

  recapTable.innerHTML = isEmpty
    ? `<p class="recap-empty">Belum ada pemain yang menyelesaikan permainan.</p>`
    : renderRecapTable(false);
  document.getElementById("recapButtons").classList.toggle("d-none", isEmpty);
  setPrintArea(isEmpty ? "" : renderRecapForPrint());
}

// Menghapus semua pemain yang sudah selesai. Pemain yang masih bermain tidak ikut terhapus.
function deleteClassRecap() {
  gameState.players = gameState.players.filter(player => !hasFinishedAllMissions(player));
  gameState.classRecap = [];
  if (!getActivePlayer()) {
    gameState.activePlayerId = null;
  }
  saveGameState();
  closeModal("deleteRecapModal");
  showRecapPage();
}

recapTable.addEventListener("click", event => {
  const detailButton = event.target.closest(".btn-detail");

  if (detailButton) {
    detailResult = gameState.classRecap.find(result => result.playerId === detailButton.dataset.playerId);
    document.getElementById("detailResult").innerHTML = renderPlayerResult(detailResult);
    bootstrap.Modal.getOrCreateInstance("#detailModal").show();
  }
});

document.getElementById("printRecap").addEventListener("click", () => printContent(renderRecapForPrint()));
document.getElementById("printDetailCertificate").addEventListener("click", () => {
  printContent(renderCertificate(detailResult));
});
document.getElementById("confirmDeleteRecap").addEventListener("click", deleteClassRecap);


// ---------- 12. MUSIK DAN EFEK SUARA ----------

const music = new Audio("assets/sounds/music.mp3");
const clickSound = new Audio("assets/sounds/click.mp3");
const soundButton = document.getElementById("soundButton");

music.loop = true;
music.volume = 0.25; // 0 = tidak terdengar, 1 = paling keras
clickSound.volume = 0.5;

// Memutar suara, kecuali jika suara sedang dimatikan.
// Browser menolak suara sebelum pemain mengklik sesuatu. Itu normal, jadi diabaikan.
function playSound(sound) {
  if (!gameState.isMuted) {
    sound.play().catch(() => {});
  }
}

function updateSoundButton() {
  const label = gameState.isMuted ? "Nyalakan suara" : "Matikan suara";

  soundButton.innerHTML = `<i class="bi ${gameState.isMuted ? "bi-volume-mute-fill" : "bi-volume-up-fill"}"></i>`;
  soundButton.title = label;
  soundButton.setAttribute("aria-label", label);
}

soundButton.addEventListener("click", () => {
  gameState.isMuted = !gameState.isMuted;
  saveGameState();
  updateSoundButton();

  if (gameState.isMuted) {
    music.pause();
  }
});

// Setiap klik pada tombol, link, atau pilihan membunyikan efek klik.
// Klik pertama sekaligus memulai musik.
document.addEventListener("click", event => {
  playSound(music);

  if (event.target.closest("button, a, input[type=radio], input[type=checkbox], .doc-part")) {
    clickSound.currentTime = 0; // ulang dari awal jika masih berbunyi
    playSound(clickSound);
  }
});

// Musik berhenti saat murid pindah ke Microsoft Word, lalu lanjut saat kembali
window.addEventListener("blur", () => music.pause());
window.addEventListener("focus", () => playSound(music));


// ---------- 13. MENJALANKAN GAME ----------

// Anak-anak sering mengklik dua kali. Klik kedua diabaikan, supaya tidak
// menekan tombol lain yang baru saja muncul di tempat yang sama.
// event.detail = klik keberapa secara beruntun (1, 2, 3, ...)
document.addEventListener("click", event => {
  if (event.detail > 1) {
    event.preventDefault();
    event.stopPropagation();
  }
}, true);

renderAvatarCards();
renderPosterTask();
updateSoundButton();
window.addEventListener("hashchange", showCurrentPage);
showCurrentPage();
