import { CalendarDays, ClipboardList, LogOut, Megaphone, Settings, Users, X } from 'lucide-react';
import { NavLink } from 'react-router';

const ADMIN_LINKS = [
  { to: '/admin/jadwal', label: 'Jadwal', icon: CalendarDays },
  { to: '/admin/riwayat', label: 'Riwayat', icon: ClipboardList },
  { to: '/admin/siswa', label: 'Siswa', icon: Users },
  { to: '/admin/pengumuman', label: 'Pengumuman', icon: Megaphone },
  { to: '/admin/pengaturan', label: 'Pengaturan', icon: Settings },
];

export default function Sidebar({ open, onClose, onLogout, adminName }) {
  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-6 flex items-center justify-between border-b-2 border-main-deep pb-4">
          <img src="/assets/icons/logo.svg" alt="Piketin" className="h-8 w-auto" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="rounded-lg p-1 text-paper hover:bg-main lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {adminName && (
          <p className="mb-4 rounded-xl border-2 border-main-deep bg-main px-3 py-2 text-xs font-medium text-paper/85">
            Masuk sebagai: <span className="font-bold text-loud">{adminName}</span>
          </p>
        )}

        <nav className="space-y-1.5">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-sm font-bold transition-colors ${
                    isActive
                      ? 'border-main-deep bg-loud text-ink'
                      : 'border-transparent text-paper hover:bg-main hover:text-loud'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="mt-6 flex w-full items-center gap-3 rounded-xl border-2 border-main-deep bg-main px-3.5 py-2.5 text-sm font-bold text-paper hover:bg-red-500 hover:text-white cursor-pointer"
      >
        <LogOut className="h-4 w-4 shrink-0" />
        <span>Keluar</span>
      </button>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r-3 border-main-deep bg-main-light lg:block">
        {navContent}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-main-deep/75" onClick={onClose} />
          <aside className="relative z-10 w-64 border-r-3 border-main-deep bg-main-light">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
