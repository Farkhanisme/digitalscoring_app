import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { atletHooks } from "../../hooks/atletHooks";

const KontingenViews = () => {
  const { kontingen, isLoading, getKontingen, socket } = atletHooks();
  const navigate = useNavigate();

  useEffect(() => {
    // Hanya tembak server jika socket sudah siap DAN data belum ada
    if (socket?.connected && kontingen.length === 0) {
      getKontingen();
    }
  }, [socket?.connected, getKontingen, kontingen.length]);

  const handleSelectKontingen = (kontingenName) => {
    navigate(`/atlet/${kontingenName}`);
  };

  // KUNCI: Hanya tampilkan loading jika data benar-benar 0 dan sedang loading
  if (isLoading && kontingen.length === 0) {
    return (
      <div className="flex justify-center items-center h-48">
        <div className="flex flex-col items-center">
          <svg
            className="animate-spin -ml-1 mr-3 h-10 w-10 text-indigo-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>

            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>

          <p className="mt-3 text-lg font-semibold text-indigo-600">
            Memuat daftar kontingen...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
        Pilih Kontingen Peserta
      </h2>

      {kontingen.length === 0 ? (
        <p className="text-lg text-gray-500 p-8 border border-dashed rounded-lg text-center">
          Tidak ada kontingen peserta yang ditemukan di database.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {kontingen.map((name) => (
            <div
              key={name}
              onClick={() => handleSelectKontingen(name)}
              className="bg-white p-6 border border-gray-200 rounded-lg shadow-md cursor-pointer transition duration-300 hover:shadow-xl hover:scale-[1.02] hover:bg-indigo-50"
            >
              <h3 className="text-xl font-extrabold text-gray-900 mt-1">
                {name}
              </h3>
              <p className="text-sm text-gray-600 mt-3">
                Klik untuk melihat detail atlet.
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default KontingenViews;
