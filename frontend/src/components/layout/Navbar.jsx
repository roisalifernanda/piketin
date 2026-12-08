import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router';

const LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/jadwal', label: 'Jadwal' },
  { to: '/riwayat', label: 'Riwayat' },
  { to: '/tentang', label: 'Tentang' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-4 border-main-deep bg-main">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center" onClick={() => setMenuOpen(false)}>
          <img src="/assets/icons/logo.svg" alt="Piketin" className="h-9 w-auto" />
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-2xl border-2 px-4 py-2 text-sm font-bold transition-transform ${
                  isActive
                    ? 'border-main-deep bg-loud text-ink shadow-[3px_3px_0_0_#FF5CA8]'
                    : 'border-transparent text-paper hover:border-loud hover:text-loud'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Buka menu"
          className="rounded-xl border-2 border-main-deep bg-loud p-2 text-ink shadow-[3px_3px_0_0_#140B2E] md:hidden cursor-pointer"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="border-t-2 border-main-deep bg-main-light px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl border-2 px-4 py-2.5 text-sm font-bold ${
                    isActive
                      ? 'border-main-deep bg-loud text-ink'
                      : 'border-transparent text-paper hover:bg-main'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
