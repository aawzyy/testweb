import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Absen() {
    const [status, setStatus] = useState(null); // Data absen hari ini
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const getHeader = () => {
        const token = localStorage.getItem('token');
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    // Cek status saat load halaman
    const checkStatus = async () => {
        try {
            const res = await axios.get('http://localhost:3000/attendance/today', getHeader());
            setStatus(res.data); // Kalau belum absen, isinya null
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        checkStatus();
    }, []);

    // Handle Klik Tombol
    const handleAbsen = async (type) => {
        setLoading(true);
        try {
            // type bisa 'in' atau 'out'
            await axios.post(`http://localhost:3000/attendance/${type}`, {}, getHeader());
            alert(`Berhasil Absen ${type === 'in' ? 'Masuk' : 'Pulang'}!`);
            checkStatus(); // Refresh status tombol
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal Absen');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md text-center">
                <h1 className="text-3xl font-bold mb-2 text-gray-800">Absensi Karyawan</h1>
                <p className="text-gray-500 mb-8">{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>

                {/* LOGIC TAMPILAN TOMBOL */}
                <div className="grid grid-cols-2 gap-4 mb-8">

                    {/* Tombol Masuk */}
                    <button
                        onClick={() => handleAbsen('in')}
                        disabled={loading || status !== null} // Disable jika loading ATAU sudah ada data absen (artinya sudah masuk)
                        className={`py-4 rounded-lg font-bold text-lg shadow transition
                    ${status === null
                                ? 'bg-green-500 hover:bg-green-600 text-white cursor-pointer'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                    >
                        {status ? `Masuk: ${status.time_in}` : 'ABSEN MASUK'}
                    </button>

                    {/* Tombol Pulang */}
                    <button
                        onClick={() => handleAbsen('out')}
                        disabled={loading || status === null || status.time_out !== null} // Disable jika loading ATAU belum masuk ATAU sudah pulang
                        className={`py-4 rounded-lg font-bold text-lg shadow transition
                    ${status && status.time_out === null
                                ? 'bg-red-500 hover:bg-red-600 text-white cursor-pointer'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                    >
                        {status?.time_out ? `Pulang: ${status.time_out}` : 'ABSEN PULANG'}
                    </button>
                </div>
                <button
                    onClick={() => navigate('/riwayat')}
                    className="w-full bg-white border border-blue-500 text-blue-500 py-3 rounded-lg font-bold mb-4 hover:bg-blue-50"
                >
                    Lihat Riwayat Absensi
                </button>
                <div className="flex justify-between border-t pt-4">
                    <button onClick={() => navigate('/profile')} className="text-blue-500 hover:underline">Ke Profil</button>
                    <button onClick={() => { localStorage.removeItem('token'); navigate('/') }} className="text-red-500 hover:underline">Logout</button>
                </div>

            </div>
        </div>
    );
}