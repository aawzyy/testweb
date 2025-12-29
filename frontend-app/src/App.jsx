import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Absen from './pages/Absen';
import Riwayat from './pages/Riwayat';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/absen" element={<Absen />} />
      <Route path="/riwayat" element={<Riwayat />} />
      <Route path="/admin" element={<AdminDashboard />} />
    </Routes>
  );
}

export default App;