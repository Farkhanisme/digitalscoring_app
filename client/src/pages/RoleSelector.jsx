import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSocketActions } from "../hooks/useContext";

function RoleSelector() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(null);
  const [showJudgeSlots, setShowJudgeSlots] = useState(false); // State baru
  const { updateIdentity } = useSocketActions();

  useEffect(() => {
    localStorage.removeItem("judgeId");
    localStorage.removeItem("activeRole");
    console.log("Storage Cleared: JudgeID removed");
  }, []);

  const gelanggangId =
    location.state?.gelanggangId || localStorage.getItem("selectedGelanggang");

  const roles = [
    { id: "announcer", title: "Announcer", icon: "📣", path: "/announcer" },
    { id: "juri", title: "Juri", icon: "⚖️", path: "/juri" },
    { id: "dewan", title: "Dewan", icon: "🏛️", path: "/dewan" },
    {
      id: "ketua",
      title: "Ketua Pertandingan",
      icon: "👨‍⚖️",
      path: "/ketua-pertandingan",
    },
    { id: "timer", title: "Timer", icon: "⏱️", path: "/timer" },
    {
      id: "tampil_nilai",
      title: "Tampil Nilai",
      icon: "🖥️",
      path: "/tampil-nilai",
    },
  ];

  const handleRoleSelect = (role) => {
    if (role.id === "juri") {
      setShowJudgeSlots(true); // Munculkan pilihan nomor juri
    } else {
      executeNavigation(role.path, role.id);
    }
  };

  const executeNavigation = (path, roleId, judgeId = null) => {
    setLoading(roleId);

    localStorage.setItem("activeRole", roleId);
    if (judgeId) {
      localStorage.setItem("judgeId", judgeId);
    } else {
      localStorage.removeItem("judgeId");
    }

    updateIdentity({
      role: roleId,
      gelanggang: gelanggangId,
      judgeId: judgeId || "-",
    });

    setTimeout(() => {
      navigate(path, {
        state: {
          gelanggang: gelanggangId,
          judgeId: judgeId,
        },
      });
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-start md:justify-center p-6">
      {/* Pilihan Nomor Juri (Overlay Modal) */}
      {/* Pilihan Nomor Juri (Overlay Modal) */}
      {showJudgeSlots && (
        <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl relative">
            <h2 className="text-2xl font-black text-slate-800 mb-10 text-center">
              Pilih Nomor Juri
            </h2>

            <div className="relative pt-12 pb-4">
              {/* LABEL SENI (Mencakup 1 - 5) */}
              <div className="absolute top-0 left-0 w-full">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em]">
                    Seni (1 - 5)
                  </span>
                  <div className="w-full h-3 border-t-2 border-x-2 border-blue-200 rounded-t-lg"></div>
                </div>
              </div>

              {/* LABEL TANDING (Mencakup 1 - 3) */}
              <div className="absolute top-5 left-0 w-[60%]">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-extrabold text-red-500 uppercase tracking-[0.2em]">
                    Tanding (1 - 3)
                  </span>
                  <div className="w-full h-2 border-t-2 border-x-2 border-red-200 rounded-t-md"></div>
                </div>
              </div>

              {/* GRID TOMBOL 1-5 */}
              <div className="grid grid-cols-5 gap-2 relative z-10">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    onClick={() => executeNavigation("/juri", "juri", num)}
                    className={`h-16 rounded-xl font-black text-xl transition-all active:scale-90 border-2 flex items-center justify-center
                ${
                  num <= 3
                    ? "bg-white border-slate-200 text-slate-700 hover:border-red-500 hover:text-red-600"
                    : "bg-white border-slate-200 text-slate-700 hover:border-blue-500 hover:text-blue-600"
                }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowJudgeSlots(false)}
              className="mt-8 w-full py-3 text-slate-400 font-bold hover:text-slate-600 transition-colors text-sm"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Tampilan Utama Tetap Sama */}
      <div className="mb-6 text-center">
        <span className="bg-green-100 text-green-700 px-4 py-1 rounded-full text-sm font-bold shadow-sm">
          Gelanggang Terpilih: {gelanggangId}
        </span>
      </div>

      <div className="max-w-4xl w-full">
        <h1 className="text-3xl font-extrabold text-slate-800 text-center mb-10">
          Pilih Peran Anda
        </h1>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => handleRoleSelect(role)}
              disabled={loading !== null}
              className={`p-6 bg-white rounded-2xl shadow-sm border-2 transition-all flex flex-col items-center
                ${loading === role.id ? "border-indigo-500 scale-95" : "hover:shadow-md hover:border-indigo-300"}`}
            >
              <span className="text-4xl mb-3">{role.icon}</span>
              <span className="text-sm font-bold text-slate-700 text-center">
                {role.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
export default RoleSelector;
