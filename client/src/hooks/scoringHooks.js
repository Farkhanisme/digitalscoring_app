/* eslint-disable react-hooks/rules-of-hooks */
import { useCallback, useEffect, useState } from "react";
import { useSocket } from "./useContext";

export const scoringHooks = () => {
  const socket = useSocket();
  const [juriSignal, setJuriSignal] = useState(null);
  const [validatedScore, setValidatedScore] = useState(null);
  const [hukumanSignal, setHukumanSignal] = useState(null);
  const [activeMatch, setActiveMatch] = useState(null);

  const [matchState, setMatchState] = useState({
    skor: { MERAH: 0, BIRU: 0 },
    hukuman: {
      MERAH: { binaan: [], teguran: [], peringatan: [] },
      BIRU: { binaan: [], teguran: [], peringatan: [] },
    },
    timer: { currentTime: 0, isRunning: false },
    isVerifying: false,
  });

  const getActiveMatch = useCallback(
    (gelanggangId) => {
      if (socket && gelanggangId) {
        socket.emit("get_aktif_partai", gelanggangId);
      }
    },
    [socket],
  );

  const requestSync = useCallback(
    (matchId, gelanggangId) => {
      if (socket) {
        socket.emit("request_sync", { matchId, gelanggangId });
      }
    },
    [socket],
  );

  const controlTimer = useCallback(
    (matchId, gelanggangId, action, duration = null) => {
      if (socket) {
        socket.emit("timer_control", {
          matchId,
          gelanggangId,
          action, // 'start', 'pause', atau 'update'
          duration, // digunakan jika action adalah 'update'
        });
      }
    },
    [socket],
  );

  // Fungsi untuk mengirim skor (Digunakan oleh Juri)
  const sendScore = useCallback(
    (matchId, scoreValue, judgeId, gelanggangId) => {
      if (socket && scoreValue) {
        socket.emit("submit_score", {
          matchId,
          score: scoreValue,
          judgeId,
          gelanggangId,
        });
      }
    },
    [socket],
  );

  const sendHukuman = useCallback(
    (matchId, gelanggangId, sudut, jenis, point, index, isReset = false) => {
      if (socket) {
        socket.emit("submit_hukuman", {
          matchId,
          gelanggangId,
          sudut,
          jenis,
          point,
          index,
          isReset, // Pastikan ini terkirim ke server
        });
      }
    },
    [socket],
  );

  const sendBantingan = useCallback(
    (matchId, gelanggangId, sudut, point, isReset = false) => {
      if (socket) {
        socket.emit("submit_bantingan", {
          matchId,
          gelanggangId,
          sudut,
          point,
          isReset,
        });
      }
    },
    [socket],
  );

  const updateRonde = useCallback(
    (matchId, gelanggangId, rondeBaru) => {
      socket.emit("update_ronde", {
        matchId,
        gelanggangId,
        rondeBaru: Number(rondeBaru),
      });
    },
    [socket],
  );

  const requestVerifikasi = useCallback(
    (matchId, gelanggangId) => {
      if (socket) {
        socket.emit("request_verifikasi", { matchId, gelanggangId });
      }
    },
    [socket],
  );

  const sendVoteVerifikasi = useCallback(
    (matchId, gelanggangId, judgeId, pilihan) => {
      if (socket) {
        socket.emit("submit_verifikasi_juri", {
          matchId,
          gelanggangId,
          judgeId,
          pilihan,
        });
      }
    },
    [socket],
  );

  // Listener untuk menangkap sinyal dari server
  useEffect(() => {
    if (!socket) return;

    socket.on("res_aktif_partai", (data) => {
      setActiveMatch(data);
    });

    socket.on("sync_full_state", (state) => {
      setMatchState(state);
    });

    socket.on("timer_sync", (timerData) => {
      setMatchState((prev) => ({ ...prev, timer: timerData }));
    });

    // Mendengar sinyal mentah (untuk nyalakan lampu kotak 1 & 2)
    socket.on("juri_input_signal", (data) => {
      setJuriSignal(data);
    });

    // Mendengar poin sah (untuk update total skor)
    socket.on("score_validated", (data) => {
      setValidatedScore(data);
    });

    // Listener untuk hukuman
    socket.on("hukuman_update", (data) => {
      setHukumanSignal(data);
    });

    return () => {
      socket.off("res_aktif_partai");
      socket.off("sync_full_state");
      socket.off("timer_sync");
      socket.off("juri_input_signal");
      socket.off("score_validated");
      socket.off("hukuman_update");
    };
  }, [socket]);

  return {
    getActiveMatch,
    requestSync,
    sendScore,
    sendHukuman,
    sendBantingan,
    controlTimer,
    updateRonde,
    requestVerifikasi,
    sendVoteVerifikasi,
    matchState,
    activeMatch,
    juriSignal,
    validatedScore,
    hukumanSignal,
  };
};
