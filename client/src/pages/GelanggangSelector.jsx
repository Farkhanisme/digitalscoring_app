import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { pertandinganHooks } from "../hooks/pertandinganHooks";

function GelanggangSelector() {
  const { joinGelanggang } = pertandinganHooks();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const mainGelanggang = [1, 2, 3];

  const handleSelect = (id) => {
    setLoading(id);
    joinGelanggang(id);
    localStorage.setItem("selectedGelanggang", id);

    setTimeout(() => {
      navigate("/role-selector", { state: { selectedGelanggang: id } });
    }, 500);
  };

  const handleOtherRole = (rolePath, roleName) => {
    localStorage.setItem("activeRole", roleName);
    navigate(rolePath);
  };

  // eslint-disable-next-line react/prop-types
  const RenderButton = ({ num }) => (
    <button
      onClick={() => handleSelect(num)}
      disabled={loading !== null}
      className={`
        h-32 w-full flex flex-col items-center justify-center rounded-xl border-2 transition-all duration-200
        ${
          loading === num
            ? "border-green-500 bg-green-50 scale-95"
            : "border-gray-200 hover:border-green-500 hover:bg-green-50 active:scale-95"
        }
      `}
    >
      <span className="text-gray-400 text-sm font-medium">Gelanggang</span>
      <span className="text-4xl font-black text-green-600">{num}</span>
      {loading === num && (
        <div className="mt-2 animate-pulse text-xs text-green-600 font-bold">
          Joining...
        </div>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-top md:justify-center p-4">
      <div className="bg-transparent p-8 max-w-lg w-full text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Pilih Gelanggang
        </h1>
        <p className="text-gray-500 mb-8 italic text-sm">
          Silakan pilih gelanggang tugas Anda saat ini
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mainGelanggang.map((num) => (
            <RenderButton key={num} num={num} />
          ))}
        </div>

        <div className="mt-4 pt-6 border-t border-gray-100">
          <button
            onClick={() => setShowModal(true)} // Munculkan Modal
            className="w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-600 font-semibold rounded-lg border border-gray-200 transition duration-200 flex items-center justify-center gap-2"
          >
            Lainnya
          </button>
        </div>

        <p className="mt-6 text-[10px] text-gray-400 uppercase tracking-widest font-bold">
          Pagar Nusa Digital Scoring APP
        </p>
      </div>

      {/* --- MODAL POPUP --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xs rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200">
            <h2 className="text-xl font-bold text-gray-800 mb-1 text-center">
              Pilih Akses Khusus
            </h2>
            <p className="text-gray-500 text-xs text-center mb-6">
              Akses ini tidak terikat pada satu gelanggang spesifik
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => handleOtherRole("/drawing", "admin")}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-200 flex flex-col items-center"
              >
                <span className="text-lg">Administrator</span>
                <span className="text-[10px] font-normal opacity-80">
                  Full Access & Management
                </span>
              </button>

              <button
                onClick={() => handleOtherRole("/tampil-jadwal", "lo")}
                className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition shadow-lg shadow-amber-200 flex flex-col items-center"
              >
                <span className="text-lg">Liaison Officer</span>
                <span className="text-[10px] font-normal opacity-80">
                  Field Coordination & Helper
                </span>
              </button>

              <button
                onClick={() => setShowModal(false)}
                className="mt-2 w-full py-2 text-gray-400 text-sm font-medium hover:text-gray-600 transition"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GelanggangSelector;
