import scoringServices from "../services/scoringServices.js";

const SCORING_WINDOW_MS = 2000;
const activeScores = {};
const matchStates = {};
const timerIntervals = {};
const verificationVotes = {};

const initMatchState = (matchId) => {
  if (!matchStates[matchId]) {
    matchStates[matchId] = {
      matchId: matchId,
      skor: { MERAH: 0, BIRU: 0 },
      hukuman: {
        MERAH: { binaan: [], teguran: [], peringatan: [] },
        BIRU: { binaan: [], teguran: [], peringatan: [] },
      },
      // Tambahkan history agar kita bisa kalkulasi ulang jika terjadi error
      history: [],
      timer: { currentTime: 0, isRunning: false },
      ronde: 1,
      isVerifying: false,
    };
  }
  return matchStates[matchId];
};

const updateGlobalScore = (state, side, point, isReset) => {
  const sideUpper = side.toUpperCase();

  // Pastikan properti skor tersedia
  if (!state.skor) state.skor = { MERAH: 0, BIRU: 0 };

  // Paksa konversi ke Number untuk menghindari string concatenation (1 + "1" = "11")
  const currentPoints = Number(state.skor[sideUpper]) || 0;
  const change = Number(point) || 0;

  if (isReset) {
    state.skor[sideUpper] = currentPoints - change;
  } else {
    state.skor[sideUpper] = currentPoints + change;
  }

  console.log(
    `[STATE UPDATE] Match: ${state.matchId} | ${sideUpper}: ${state.skor[sideUpper]}`,
  );
};

export const setupScoringHandlers = (io, socket) => {
  socket.on("request_sync", ({ matchId, gelanggangId }) => {
    initMatchState(matchId);
    socket.join(`gelanggang_${gelanggangId}`); //broadcast room
    socket.emit("sync_full_state", matchStates[matchId]);
  });

  socket.on("submit_score", ({ matchId, score, judgeId, gelanggangId }) => {
    const finalMatchId = matchId || "test-match";
    const state = initMatchState(finalMatchId);

    io.to(`gelanggang_${gelanggangId}`).emit("juri_input_signal", {
      matchId: finalMatchId,
      judgeId,
      scoreValue: score,
    });

    if (!activeScores[finalMatchId]) {
      activeScores[finalMatchId] = { votes: {}, isValidated: false };
      timer[finalMatchId] = setTimeout(() => {
        delete activeScores[finalMatchId];
        delete timers[finalMatchId];
      }, SCORING_WINDOW_MS);
    }

    const currentMatch = activeScores[finalMatchId];
    currentMatch.votes[score] = (currentMatch.votes[score] || 0) + 1;

    if (currentMatch.votes[score] >= 2 && !currentMatch.isValidated) {
      currentMatch.isValidated = true;
      const isBlue = score > 10;
      const actualScore = isBlue ? score - 10 : score;
      const side = isBlue ? "BIRU" : "MERAH";

      updateGlobalScore(state, side, actualScore, false);

      state.history.push({
        type: "JURI",
        side,
        points: actualScore,
        time: Date.now(),
      });
      io.to(`gelanggang_${gelanggangId}`).emit("sync_full_state", state);
    }
  });

  // --- HANDLER HUKUMAN (KETUA) ---
  socket.on(
    "submit_hukuman",
    ({ matchId, gelanggangId, sudut, jenis, point, index, isReset }) => {
      const state = initMatchState(matchId);
      const side = sudut.toUpperCase();

      // Simpan data hukuman ke dalam array agar state tetap utuh
      if (!isReset) {
        state.hukuman[side][jenis].push({ index, point });
      } else {
        state.hukuman[side][jenis] = state.hukuman[side][jenis].filter(
          (h) => h.index !== index,
        );
      }

      // Update skor total
      updateGlobalScore(state, side, point, isReset);

      state.history.push({
        type: "HUKUMAN",
        side,
        jenis,
        points: point,
        isReset,
        time: Date.now(),
      });
      io.to(`gelanggang_${gelanggangId}`).emit("sync_full_state", state);
    },
  );

  // --- HANDLER BANTINGAN (KETUA) ---
  socket.on(
    "submit_bantingan",
    ({ matchId, gelanggangId, sudut, point, isReset }) => {
      const state = initMatchState(matchId);

      updateGlobalScore(state, sudut, point, isReset);

      state.history.push({
        type: "BANTINGAN",
        side: sudut.toUpperCase(),
        points: point,
        isReset,
        time: Date.now(),
      });
      io.to(`gelanggang_${gelanggangId}`).emit("sync_full_state", state);
    },
  );

  socket.on("timer_control", ({ matchId, gelanggangId, action, duration }) => {
    const state = initMatchState(matchId);

    if (action === "start") {
      state.timer.isRunning = true;

      // Jika interval belum ada, buat baru untuk match ini
      if (!timerIntervals[matchId]) {
        timerIntervals[matchId] = setInterval(() => {
          if (state.timer.isRunning) {
            // Logika Count-Up: Tambah 1 detik
            state.timer.currentTime += 1;

            // Kirim update ke semua perangkat di gelanggang tersebut
            io.to(`gelanggang_${gelanggangId}`).emit("sync_full_state", state);
          }
        }, 1000);
      }
    }

    if (action === "pause") {
      state.timer.isRunning = false;
      // Opsional: Clear interval untuk hemat resource saat pause
      if (timerIntervals[matchId]) {
        clearInterval(timerIntervals[matchId]);
        delete timerIntervals[matchId];
      }
    }

    if (action === "update") {
      // Digunakan untuk reset (duration = 0) atau set manual
      state.timer.currentTime = duration;
    }

    // Broadcast status terbaru (isRunning / currentTime) setelah aksi diterima
    io.to(`gelanggang_${gelanggangId}`).emit("sync_full_state", state);
  });

  socket.on("get_aktif_partai", (gelanggangId) => {
    scoringServices
      .findAktifPartai(gelanggangId)
      .then((item) => {
        socket.emit("res_aktif_partai", item);
      })
      .catch((err) => console.error("Error fetching Aktif Partai"));
  });

  socket.on("update_ronde", ({ matchId, gelanggangId, rondeBaru }) => {
    const state = initMatchState(matchId);

    // Update ronde
    state.ronde = rondeBaru;

    // OTOMATIS: Hentikan timer dan reset ke 0 setiap ganti ronde
    state.timer.isRunning = false;
    state.timer.currentTime = 0;

    // Bersihkan interval jika ada
    if (timerIntervals[matchId]) {
      clearInterval(timerIntervals[matchId]);
      delete timerIntervals[matchId];
    }

    console.log(`[RONDE UPDATE] Match: ${matchId} | Ronde: ${rondeBaru}`);

    // Broadcast ke semua perangkat
    io.to(`gelanggang_${gelanggangId}`).emit("sync_full_state", state);
  });

  // 1. Handler Ketua: Menyalakan Mode Verifikasi
  socket.on("request_verifikasi", ({ matchId, gelanggangId }) => {
    const state = initMatchState(matchId);

    // Set status verifikasi jadi true
    state.isVerifying = true;
    state.timer.isRunning = false; // Otomatis pause timer saat VAR

    // Inisialisasi data vote di state agar terkirim ke client
    state.verifikasiResult = { merah: 0, biru: 0, kuning: 0, total: 0 };

    // Data internal server untuk validasi (tetap gunakan Set untuk keamanan)
    verificationVotes[matchId] = { voters: new Set() };

    // Reset data voting untuk match ini
    verificationVotes[matchId] = {
      // merah: 0,
      // biru: 0,
      // kuning: 0,
      voters: new Set(),
    };

    console.log(`[VAR START] Match: ${matchId}`);
    io.to(`gelanggang_${gelanggangId}`).emit("sync_full_state", state);
  });

  socket.on(
    "submit_verifikasi_juri",
    ({ matchId, gelanggangId, judgeId, pilihan }) => {
      const state = initMatchState(matchId);

      if (!state.isVerifying || !verificationVotes[matchId]) return;

      const internal = verificationVotes[matchId];
      if (internal.voters.has(judgeId)) return;

      // 1. Update data internal dan state untuk broadcast
      internal.voters.add(judgeId);
      state.verifikasiResult[pilihan] += 1;
      state.verifikasiResult.total += 1;

      console.log(
        `[VAR VOTE] Match: ${matchId} | Juri ${judgeId} memilih ${pilihan}`,
      );

      // 2. Broadcast progres suara ke semua perangkat
      io.to(`gelanggang_${gelanggangId}`).emit("sync_full_state", state);

      // 3. Cek jika mayoritas tercapai (>= 2 suara)
      if (state.verifikasiResult[pilihan] >= 2) {
        console.log(`[VAR ENDED] Result: ${pilihan} - Waiting 2s to close...`);

        // Simpan hasil akhir ke state sementara agar UI bisa menampilkan "PEMENANG: MERAH" dsb
        state.verifikasiFinalResult = pilihan;

        setTimeout(() => {
          const finalState = initMatchState(matchId);
          finalState.isVerifying = false;
          finalState.verifikasiResult = null;
          finalState.verifikasiFinalResult = null;
          delete verificationVotes[matchId];

          io.to(`gelanggang_${gelanggangId}`).emit(
            "sync_full_state",
            finalState,
          );
        }, 2000); // Jeda 2.5 detik sebelum modal hilang
      }
    },
  );
};
