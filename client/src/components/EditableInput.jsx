import { useState } from "react";
import PropTypes from "prop-types";
import { hurufKapital } from "../util/capitalize";
import { useEffect } from "react";

// Komponen untuk membuat sel tabel dapat diedit
const EditableInput = ({
  initialValue,
  idData,
  dataField,
  onUpdate,
  className,
}) => {
  // 1. State untuk nilai input (Controlled Component)
  const [value, setValue] = useState(initialValue || "");
  // 2. State untuk feedback (opsional)
  const [status, setStatus] = useState("idle"); // 'idle', 'saving', 'saved', 'error'

  useEffect(() => {
    // Setiap kali initialValue (prop) berubah (misalnya, saat ganti Tanding/Seni),
    // update state internal (value) dengan nilai baru.
    setValue(initialValue || "");
  }, [initialValue]);

  // Handler yang dipanggil saat user menekan Enter atau kehilangan fokus
  const handleSave = () => {
    // Hanya proses jika nilainya benar-benar berubah dari nilai awal
    if (value === initialValue || status === "saving") {
      return;
    }

    // Panggil fungsi update dari komponen induk
    setStatus("saving");
    onUpdate(idData, dataField, value)
      .then(() => {
        setStatus("saved");
        // Atur ulang ke 'idle' setelah 1.5 detik
        setTimeout(() => setStatus("idle"), 500);
      })
      .catch(() => {
        setStatus("error");
        // Biarkan 'error' sampai user mencoba lagi atau memuat ulang
      });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.target.blur(); // Memicu onBlur untuk menyimpan
    }
  };

  // Kelas tambahan untuk styling berdasarkan status
  let inputClass =
    "border-transparent focus:border-indigo-500 focus:ring-indigo-500";
  if (status === "saving")
    inputClass = "border-yellow-400 bg-yellow-50 focus:border-yellow-500";
  if (status === "saved")
    inputClass = "border-green-500 bg-green-50 focus:border-green-500";
  if (status === "error")
    inputClass = "border-red-500 bg-red-50 focus:border-red-500";

  return (
    <td
      className={`whitespace-nowrap text-center text-sm font-semibold ${className}`}
    >
      <input
        type="text"
        value={value}
        onChange={(e) => {
          setValue(hurufKapital(e.target.value));
          setStatus("idle"); // Reset status saat mulai mengetik
        }}
        onBlur={handleSave} // Simpan saat input kehilangan fokus
        onKeyDown={handleKeyDown} // Simpan saat Enter ditekan (memicu blur)
        // Styling input agar terlihat seperti teks biasa, tapi dapat diedit
        className={`w-20 text-center bg-transparent focus:outline-none border-b-2 
                    transition duration-200 ${inputClass}`}
      />
      {/* Feedback status kecil di bawah input (opsional) */}
      {status !== "idle" && (
        <span
          className={`text-xs block ${
            status === "error" ? "text-red-500" : "text-gray-500"
          }`}
        >
          {status}
        </span>
      )}
    </td>
  );
};

EditableInput.propTypes = {
  initialValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  idData: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  dataField: PropTypes.string.isRequired,
  onUpdate: PropTypes.func.isRequired,
  className: PropTypes.string,
};

export default EditableInput;
