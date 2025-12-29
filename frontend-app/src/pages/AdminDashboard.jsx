import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';

export default function AdminDashboard() {
  const [tab, setTab] = useState('karyawan');
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const navigate = useNavigate();

  // Mode Edit/Tambah
  const [editingId, setEditingId] = useState(null); // Jika null = Mode Tambah, Jika isi ID = Mode Edit

  // State Form User (Dipakai untuk Tambah & Edit)
  const [formData, setFormData] = useState({ 
    name: '', email: '', password: '', role: 'employee', position: 'Staff', phone: '' 
  });

  const getHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

  // --- FETCH DATA ---
  const fetchData = async () => {
    try {
        if (tab === 'karyawan') {
            const res = await axios.get('http://localhost:3000/users', getHeader());
            setUsers(res.data);
        } else {
            const res = await axios.get('http://localhost:3000/attendance/all', getHeader());
            setLogs(res.data);
        }
    } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
            navigate('/');
        }
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchData(); }, [tab]);

  // --- SOCKET IO NOTIFIKASI ---
  useEffect(() => {
    const socket = io('http://localhost:3000');
    socket.on('admin_alert', (payload) => alert("🔔 NOTIFIKASI: " + payload.message));
    return () => socket.disconnect();
  }, []);

  // --- LOGIC FORM ---
  
  // 1. Reset Form
  const resetForm = () => {
      setFormData({ name: '', email: '', password: '', role: 'employee', position: 'Staff', phone: '' });
      setEditingId(null);
  };

  // 2. Klik Tombol Edit di Tabel
  const handleEditClick = (user) => {
      setEditingId(user.id);
      setFormData({
          name: user.name,
          email: user.email,
          password: '', // Password dikosongkan (opsional diisi)
          role: user.role,
          position: user.position || '',
          phone: user.phone || ''
      });
      // Scroll ke atas (ke form)
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 3. Submit Form (Bisa Create atau Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
        if (editingId) {
            // --- MODE UPDATE ---
            // Password boleh kosong kalau tidak mau diganti
            const dataToSend = { ...formData };
            if (!dataToSend.password) delete dataToSend.password;

            await axios.put(`http://localhost:3000/users/${editingId}`, dataToSend, getHeader());
            alert(`User ${formData.name} berhasil diupdate!`);
        } else {
            // --- MODE CREATE ---
            if (!formData.password) return alert("Password wajib diisi untuk user baru!");
            await axios.post('http://localhost:3000/users', formData, getHeader());
            alert(`User ${formData.name} berhasil ditambahkan!`);
        }
        
        resetForm();
        fetchData();
    } catch (err) {
        alert("Gagal menyimpan data: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 font-sans">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        
        <div className="bg-gray-800 p-6 flex justify-between items-center text-white">
            <h1 className="text-2xl font-bold">Admin HRD Dashboard</h1>
            <button onClick={() => { localStorage.removeItem('token'); navigate('/'); }} className="bg-red-500 px-4 py-2 rounded font-bold hover:bg-red-600">Logout</button>
        </div>

        {/* TAB MENU */}
        <div className="flex border-b bg-gray-50">
            <button onClick={() => setTab('karyawan')} className={`flex-1 py-3 font-bold ${tab === 'karyawan' ? 'bg-white border-t-4 border-blue-600 text-blue-800' : 'text-gray-500 hover:bg-gray-100'}`}>👥 Manage Karyawan</button>
            <button onClick={() => setTab('absen')} className={`flex-1 py-3 font-bold ${tab === 'absen' ? 'bg-white border-t-4 border-blue-600 text-blue-800' : 'text-gray-500 hover:bg-gray-100'}`}>📊 Monitoring Absen</button>
        </div>

        <div className="p-6">
            {tab === 'karyawan' && (
                <div>
                    {/* --- FORM INPUT (CREATE / UPDATE) --- */}
                    <div className={`p-6 rounded-lg mb-8 border ${editingId ? 'bg-yellow-50 border-yellow-200' : 'bg-blue-50 border-blue-100'}`}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className={`font-bold text-lg ${editingId ? 'text-yellow-800' : 'text-blue-800'}`}>
                                {editingId ? `✏️ Edit User (ID: ${editingId})` : '➕ Tambah Karyawan Baru'}
                            </h3>
                            {editingId && <button onClick={resetForm} className="text-sm text-gray-500 hover:underline">Batal Edit</button>}
                        </div>

                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <input required placeholder="Nama Lengkap" className="border p-2 rounded" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} />
                            <input required type="email" placeholder="Email Kantor" className="border p-2 rounded" value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} />
                            <input type="password" placeholder={editingId ? "Kosongkan jika tidak ganti pass" : "Password (Wajib)"} className="border p-2 rounded" value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})} />
                            
                            <input placeholder="Posisi / Jabatan" className="border p-2 rounded" value={formData.position} onChange={e=>setFormData({...formData, position: e.target.value})} />
                            <input placeholder="No. Handphone" className="border p-2 rounded" value={formData.phone} onChange={e=>setFormData({...formData, phone: e.target.value})} />
                            
                            <select className="border p-2 rounded bg-white" value={formData.role} onChange={e=>setFormData({...formData, role: e.target.value})}>
                                <option value="employee">Employee</option>
                                <option value="admin">Admin</option>
                            </select>

                            <div className="lg:col-span-3">
                                <button className={`w-full py-2 rounded font-bold text-white shadow transition ${editingId ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
                                    {editingId ? 'Simpan Perubahan' : '+ Tambah User'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* --- TABEL KARYAWAN --- */}
                    <div className="overflow-x-auto border rounded-lg">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-800 text-white">
                                <tr>
                                    <th className="p-3">Info Akun</th>
                                    <th className="p-3">Posisi & Kontak</th>
                                    <th className="p-3">Role</th>
                                    <th className="p-3 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3">
                                            <div className="font-bold text-gray-800">{u.name}</div>
                                            <div className="text-sm text-gray-500">{u.email}</div>
                                        </td>
                                        <td className="p-3">
                                            <div className="text-sm font-semibold">{u.position || '-'}</div>
                                            <div className="text-sm text-gray-500">{u.phone || '-'}</div>
                                        </td>
                                        <td className="p-3">
                                            <span className={`text-xs px-2 py-1 rounded font-bold uppercase ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="p-3 text-center">
                                            <button 
                                                onClick={() => handleEditClick(u)}
                                                className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 shadow"
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {tab === 'absen' && (
                <div>
                     <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-800 text-white">
                                <tr>
                                    <th className="p-3">ID User</th>
                                    <th className="p-3">Tanggal</th>
                                    <th className="p-3 text-center">Jam Masuk</th>
                                    <th className="p-3 text-center">Jam Pulang</th>
                                    <th className="p-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {logs.map((l) => (
                                    <tr key={l.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-bold text-gray-600">User #{l.userId}</td>
                                        <td className="p-3">{new Date(l.date).toLocaleDateString('id-ID')}</td>
                                        <td className="p-3 text-center text-green-600 font-bold">{l.time_in}</td>
                                        <td className="p-3 text-center text-red-600 font-bold">{l.time_out || '-'}</td>
                                        <td className="p-3 text-center">{l.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}