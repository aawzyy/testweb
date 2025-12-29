import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Riwayat() {
  const [logs, setLogs] = useState([]);
  // Default tanggal: Hari ini
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  const fetchHistory = async () => {
    const token = localStorage.getItem('token');
    try {
      // Panggil API dengan Query Params
      const res = await axios.get(`http://localhost:3000/attendance/history?from=${startDate}&to=${endDate}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(res.data);
    } catch (err) {
      console.error(err);
      if(err.response?.status === 401) navigate('/');
    }
  };

  // Panggil data saat pertama kali buka atau saat tanggal berubah
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHistory();
  }, []); // Jika ingin otomatis refresh saat tanggal diganti, masukkan [startDate, endDate] disini

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded shadow p-6">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Riwayat Absensi</h1>
            <button onClick={() => navigate('/absen')} className="text-blue-500 hover:underline">
                &larr; Kembali ke Absen
            </button>
        </div>

        {/* AREA FILTER */}
        <div className="bg-blue-50 p-4 rounded mb-6 flex flex-col md:flex-row gap-4 items-end">
            <div className="w-full">
                <label className="block text-sm font-bold text-gray-700 mb-1">Dari Tanggal</label>
                <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="border p-2 rounded w-full"
                />
            </div>
            <div className="w-full">
                <label className="block text-sm font-bold text-gray-700 mb-1">Sampai Tanggal</label>
                <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="border p-2 rounded w-full"
                />
            </div>
            <button 
                onClick={fetchHistory}
                className="bg-blue-600 text-white px-6 py-2 rounded h-10 font-bold hover:bg-blue-700 w-full md:w-auto"
            >
                Cari
            </button>
        </div>

        {/* TABEL DATA */}
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
                <thead>
                    <tr className="bg-gray-100 text-gray-600 uppercase text-sm leading-normal">
                        <th className="py-3 px-6 text-left">Tanggal</th>
                        <th className="py-3 px-6 text-center">Jam Masuk</th>
                        <th className="py-3 px-6 text-center">Jam Pulang</th>
                        <th className="py-3 px-6 text-center">Status</th>
                    </tr>
                </thead>
                <tbody className="text-gray-600 text-sm font-light">
                    {logs.length > 0 ? (
                        logs.map((log) => (
                            <tr key={log.id} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="py-3 px-6 text-left whitespace-nowrap font-medium">
                                    {log.date}
                                </td>
                                <td className="py-3 px-6 text-center text-green-600">
                                    {log.time_in}
                                </td>
                                <td className="py-3 px-6 text-center text-red-600">
                                    {log.time_out || '-'}
                                </td>
                                <td className="py-3 px-6 text-center">
                                    <span className={`px-3 py-1 rounded-full text-xs 
                                        ${log.time_out ? 'bg-green-200 text-green-800' : 'bg-yellow-200 text-yellow-800'}`}>
                                        {log.status}
                                    </span>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="4" className="py-6 text-center text-gray-400">
                                Tidak ada data absensi pada rentang tanggal ini.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>

      </div>
    </div>
  );
}