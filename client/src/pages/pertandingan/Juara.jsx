import { pertandinganHooks } from "../../hooks/pertandinganHooks";

function Juara() {
  const { dataJuara } = pertandinganHooks();

  return (
    <div className="p-10 print:p-0 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-extrabold mb-8 text-slate-800 border-b-4 border-blue-600 inline-block">
          Klasemen Perolehan Medali
        </h1>

        <div className="overflow-hidden bg-white rounded-2xl shadow-2xl border border-slate-200">
          <table className="w-full border-collapse">
            <thead className="bg-slate-800 text-white">
              <tr>
                <th className="p-4 w-16">Rank</th>
                <th className="p-4 text-left">Kontingen</th>
                <th className="p-4 text-center">🥇 Emas</th>
                <th className="p-4 text-center">🥈 Perak</th>
                <th className="p-4 text-center">🥉 Perunggu</th>
                <th className="p-4 text-center bg-blue-700">Total Medali</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(dataJuara) && dataJuara.length > 0 ? (
                dataJuara.map((k, idx) => {
                  // Total medali (bukan poin)
                  const totalMedali = k.emas + k.perak + k.perunggu;

                  return (
                    <tr
                      key={idx}
                      className="border-b text-center hover:bg-blue-50 transition-colors even:bg-slate-50"
                    >
                      <td className="p-4 font-bold text-slate-500">
                        {idx === 0 ? "🏆" : `#${idx + 1}`}
                      </td>
                      <td className="p-4 text-left font-bold text-slate-800">
                        {k.kontingen}
                      </td>
                      <td className="p-4 text-yellow-600 font-bold text-2xl">
                        {k.emas}
                      </td>
                      <td className="p-4 text-slate-400 font-bold text-2xl">
                        {k.perak}
                      </td>
                      <td className="p-4 text-orange-600 font-bold text-2xl">
                        {k.perunggu}
                      </td>
                      <td className="p-4 font-black text-blue-700 text-2xl bg-blue-50/50">
                        {totalMedali}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="p-20 text-center text-slate-400 italic"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">📊</span>
                      <p>
                        Data pertandingan belum tersedia atau belum selesai.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 text-sm text-slate-500 italic px-2">
          * Penentuan peringkat berdasarkan: 1. Emas terbanyak, 2. Perak
          terbanyak, 3. Perunggu terbanyak.
        </div>
      </div>
    </div>
  );
}

export default Juara;
