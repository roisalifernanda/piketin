import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import AdminLayout from './components/layout/AdminLayout';
import PublicLayout from './components/layout/PublicLayout';
import Announcements from './pages/admin/Announcements';
import Login from './pages/admin/Login';
import ManageHistory from './pages/admin/ManageHistory';
import ManageSchedule from './pages/admin/ManageSchedule';
import ManageStudents from './pages/admin/ManageStudents';
import ScheduleForm from './pages/admin/ScheduleForm';
import Settings from './pages/admin/Settings';
import About from './pages/public/About';
import History from './pages/public/History';
import Home from './pages/public/Home';
import Schedule from './pages/public/Schedule';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/jadwal" element={<Schedule />} />
          <Route path="/riwayat" element={<History />} />
          <Route path="/tentang" element={<About />} />
        </Route>

        <Route path="/admin/login" element={<Login />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/jadwal" replace />} />
          <Route path="jadwal" element={<ManageSchedule />} />
          <Route path="jadwal/tambah" element={<ScheduleForm />} />
          <Route path="jadwal/ubah/:day" element={<ScheduleForm />} />
          <Route path="riwayat" element={<ManageHistory />} />
          <Route path="siswa" element={<ManageStudents />} />
          <Route path="pengumuman" element={<Announcements />} />
          <Route path="pengaturan" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
