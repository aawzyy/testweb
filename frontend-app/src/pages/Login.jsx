import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // eslint-disable-next-line no-unused-vars
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      console.log("Mencoba login...", { email, password }); // Debugging
      
      // Tembak Backend
      const res = await axios.post('http://localhost:3000/auth/login', {
        email, 
        password
      });

      console.log("Respon Backend:", res.data); // Lihat apa balikan backend

      // Simpan Token
      localStorage.setItem('token', res.data.access_token);
      const role = res.data.user.role;
      alert('Login Berhasil! Token tersimpan.');
      if (role === 'admin') {
          navigate('/admin'); // Admin ke halaman khusus
      } else {
          navigate('/profile'); // Karyawan ke profil
      }
     
    } catch (err) {
      console.error(err);
      alert('Login Gagal: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <form onSubmit={handleLogin} className="p-10 bg-white rounded-lg shadow-xl w-96">
        <h1 className="text-2xl font-bold mb-5 text-center text-blue-600">Login Absensi</h1>
        
        <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
            <input 
                className="border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" 
                placeholder="test@kantor.com" 
                value={email}
                onChange={e => setEmail(e.target.value)} 
            />
        </div>
        
        <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2">Password</label>
            <input 
                className="border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline" 
                type="password" 
                placeholder="123456"
                value={password}
                onChange={e => setPassword(e.target.value)} 
            />
        </div>

        <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full">
            Masuk
        </button>
      </form>
    </div>
  );
}