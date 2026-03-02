/* eslint-disable react-hooks/rules-of-hooks */
import { useState, useEffect, useCallback } from "react";
import { useSocket } from "./useContext";

export const atletHooks = () => {
  const socket = useSocket();
  const [atletsTanding, setAtletsTanding] = useState([]);
  const [atletsSeni, setAtletsSeni] = useState([]);
  const [atlets, setAtlets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [kontingen, setKontingen] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!socket?.connected && isLoading) {
        setIsLoading(false); // Berhenti loading jika 5 detik tidak ada respon
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [socket, isLoading]);

  const getKontingen = useCallback(() => {
    if (!socket?.connected || kontingen.length > 0) return;

    setIsLoading(true);
    socket.emit("getKontingen");
  }, [kontingen.length, socket]);

  const getAllAtlets = useCallback(
    (kontingenSearch = "") => {
      if (!socket?.connected || !kontingenSearch) return;
      // setAtlets([]);
      socket.emit("getAllAtlets", { kontingenSearch });
    },
    [socket]
  );

  // Fungsi Mutasi (Tetap sama)
  const deleteAtletTanding = (id) => socket?.emit("deleteAtletTanding", id);
  const deleteAtletSeni = (id) => socket?.emit("deleteAtletSeni", id);
  const addAtletTanding = (data) => socket?.emit("addAtletTanding", data);
  const addAtletSeni = (data) => socket?.emit("addAtletSeni", data);
  const editAtletTanding = (id, f, v) =>
    socket?.emit("editAtletTanding", id, f, v);
  const editAtletSeni = (id, f, v) => socket?.emit("editAtletSeni", id, f, v);

  useEffect(() => {
    if (!socket) return;

    const handleInitialTanding = (items) => setAtletsTanding(items);
    const handleInitialSeni = (items) => setAtletsSeni(items);
    const handleKontingenData = (res) => {
      setKontingen(res.data || []);
      setIsLoading(false);
    };
    const handleAllAtlets = (res) => {
      console.log(res);

      setAtlets(res.data || []);
      setIsLoading(false);
    };

    // Panggil data awal saat socket connect
    const onConnect = () => {
      socket.emit("initialRequestTanding");
      socket.emit("initialRequestSeni");
    };

    if (socket.connected) onConnect();

    socket.on("connect", onConnect);
    socket.on("initialDataTanding", handleInitialTanding);
    socket.on("initialDataSeni", handleInitialSeni);
    socket.off("resKontingen").on("resKontingen", handleKontingenData);
    socket.off("resAllAtlet").on("resAllAtlet", handleAllAtlets);

    // Socket Update Listeners
    socket.on("newAtletTanding", (newItem) => {
      setAtletsTanding((prev) =>
        prev.find((i) => i.id === newItem.id)
          ? prev.map((i) => (i.id === newItem.id ? newItem : i))
          : [...prev, newItem]
      );
    });

    return () => {
      socket.off("connect", onConnect);
      socket.off("initialDataTanding", handleInitialTanding);
      socket.off("initialDataSeni", handleInitialSeni);
      socket.off("resKontingen", handleKontingenData);
      socket.off("resAllAtlet", handleAllAtlets);
      socket.removeAllListeners("newAtletTanding");
      socket.removeAllListeners("deletedAtletTanding");
      socket.removeAllListeners("newAtletSeni");
      socket.removeAllListeners("deletedAtletSeni");
    };
  }, [socket]);

  return {
    atletsTanding,
    atletsSeni,
    atlets,
    kontingen,
    isLoading,
    socket,
    getKontingen,
    getAllAtlets,
    addAtletTanding,
    addAtletSeni,
    editAtletTanding,
    editAtletSeni,
    deleteAtletTanding,
    deleteAtletSeni,
  };
};
