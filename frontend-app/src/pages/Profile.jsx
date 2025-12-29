import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();

  // State Form
  const [formData, setFormData] = useState({
    phone: '',
    position: '', // Read only buat user, tapi ditampilkan
    password: '', // Untuk ganti password
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [preview, setPreview] = useState('');

  const getHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  const fetchProfile = async () => {
    try {
        const res = await axios.get('http://localhost:3000/auth/profile', getHeader());
        setUser(res.data);
        setFormData({
            phone: res.data.phone || '',
            position: res.data.position || 'Staff',
            password: '' // Password selalu kosong saat awal load
        });
        setPreview(res.data.photo_url || null);
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
        localStorage.removeItem('token');
        navigate('/');
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchProfile(); }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
        setPhotoFile(file);
        setPreview(URL.createObjectURL(file)); 
    }
  };

  const handleSave = async () => {
    try {
        const data = new FormData();
        data.append('phone', formData.phone);
        // User TIDAK BOLEH ubah posisi sendiri, jadi posisi tidak dikirim (atau dikirim tapi di backend diabaikan kalau bukan admin)
        // data.append('position', formData.position); 
        
        // Kirim password HANYA jika diisi
        if (formData.password) {
            data.append('password', formData.password);
        }
        
        if (photoFile) {
            data.append('photo', photoFile);
        }

        await axios.put('http://localhost:3000/users/profile', data, {
            headers: {
                ...getHeader().headers,
                'Content-Type': 'multipart/form-data'
            }
        });
        
        alert("Profil berhasil diupdate!");
        setIsEditing(false);
        fetchProfile();
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
        alert("Gagal update profil");
    }
  };

  if (!user) return <div className="p-10 text-center">Loading Data...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex justify-center items-start pt-10">
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-lg">
            <h1 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-4">Profil Karyawan</h1>
            
            {/* --- BAGIAN ATAS: FOTO & NAMA --- */}
            <div className="flex flex-col items-center mb-6">
                <div className="relative w-32 h-32 mb-4">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-500 bg-gray-200">
                        {preview ? (
                            <img src={preview} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-400">
                                {user.name ? user.name[0] : 'U'}
                            </div>
                        )}
                    </div>
                    {isEditing && (
                        <label className="absolute bottom-0 right-0 bg-gray-800 text-white p-2 rounded-full cursor-pointer hover:bg-gray-700 shadow border-2 border-white">
                            <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                            📷
                        </label>
                    )}
                </div>

                <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
                <p className="text-gray-500">{user.email}</p>
                <div className="mt-2 flex gap-2">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold uppercase">{user.role}</span>
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold uppercase">{formData.position}</span>
                </div>
            </div>

            {/* --- BAGIAN FORM --- */}
            <div className="space-y-4">
                
                {/* 1. POSISI (Read Only) */}
                <div>
                    <label className="block text-sm font-bold text-gray-700">Posisi / Jabatan</label>
                    <input 
                        disabled 
                        value={formData.position}
                        className="w-full border p-2 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
                    />
                </div>

                {/* 2. NO HP (Editable) */}
                <div>
                    <label className="block text-sm font-bold text-gray-700">Nomor Handphone</label>
                    <input 
                        disabled={!isEditing}
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className={`w-full border p-2 rounded ${isEditing ? 'border-blue-500 bg-white' : 'bg-gray-50 text-gray-600'}`}
                        placeholder="08xxxxxxxx"
                    />
                </div>

                {/* 3. PASSWORD (Editable only) */}
                {isEditing && (
                    <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                        <label className="block text-sm font-bold text-yellow-800 mb-1">Ganti Password (Opsional)</label>
                        <input 
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-yellow-400"
                            placeholder="Isi jika ingin mengganti password..."
                        />
                    </div>
                )}

                {/* TOMBOL AKSI */}
                <div className="pt-4 flex gap-3">
                    {isEditing ? (
                        <>
                            <button onClick={handleSave} className="flex-1 bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700">Simpan</button>
                            <button onClick={() => setIsEditing(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded font-bold hover:bg-gray-400">Batal</button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => setIsEditing(true)} className="flex-1 bg-yellow-500 text-white py-2 rounded font-bold hover:bg-yellow-600">Edit Profil</button>
                            <button onClick={() => navigate('/absen')} className="flex-1 bg-indigo-600 text-white py-2 rounded font-bold hover:bg-indigo-700">Menu Absen</button>
                        </>
                    )}
                </div>
                
                {!isEditing && (
                     <button onClick={() => {localStorage.removeItem('token'); navigate('/')}} className="w-full border border-red-500 text-red-500 py-2 rounded font-bold hover:bg-red-50 mt-2">
                        Logout
                    </button>
                )}
            </div>
        </div>
    </div>
  );
}