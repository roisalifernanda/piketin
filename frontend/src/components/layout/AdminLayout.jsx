import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { api } from '../../services/api';
import AdminReminderPopup from '../feedback/AdminReminderPopup';
import ProgressBar from '../feedback/ProgressBar';
import Sidebar from './Sidebar';

export default function AdminLayout() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.getMe()
      .then((res) => {
        if (active) {
          setAdmin(res.admin);
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) {
          navigate('/admin/login', { replace: true });
        }
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await api.logout();
    } finally {
      navigate('/admin/login', { replace: true });
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-main">
        <ProgressBar active />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-main text-paper">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
        adminName={admin?.display_name}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b-2 border-main-deep bg-main-light px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka menu admin"
            className="rounded-xl border-2 border-main-deep bg-loud p-2 text-ink cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display font-bold text-paper">Panel Admin</span>
          <div className="w-9" />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet context={{ admin, setAdmin }} />
        </main>
      </div>
      <AdminReminderPopup />
    </div>
  );
}
