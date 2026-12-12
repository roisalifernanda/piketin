import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../services/api';
import { useRefetchOnFocus } from '../../utils/useRefetchOnFocus';

export default function Footer() {
  const [classInfo, setClassInfo] = useState(null);

  const fetchClassInfo = useCallback(() => {
    api.getPublicAbout()
      .then((res) => setClassInfo(res?.data?.class_setting ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchClassInfo();
  }, [fetchClassInfo]);

  useRefetchOnFocus(fetchClassInfo);

  return (
    <footer className="mt-16 border-t-4 border-main-deep bg-second text-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-xl font-extrabold">
            {classInfo?.class_name || 'Piketin'}
          </p>
          {classInfo?.school_year && (
            <p className="text-xs font-semibold opacity-80">Tahun Ajaran {classInfo.school_year}</p>
          )}
        </div>

        <nav className="flex flex-wrap gap-2 text-sm font-bold">
          <Link to="/" className="rounded-xl border-2 border-main-deep bg-main px-3 py-1.5 text-paper hover:bg-loud hover:text-ink">Beranda</Link>
          <Link to="/jadwal" className="rounded-xl border-2 border-main-deep bg-main px-3 py-1.5 text-paper hover:bg-loud hover:text-ink">Jadwal</Link>
          <Link to="/riwayat" className="rounded-xl border-2 border-main-deep bg-main px-3 py-1.5 text-paper hover:bg-loud hover:text-ink">Riwayat</Link>
          <Link to="/tentang" className="rounded-xl border-2 border-main-deep bg-main px-3 py-1.5 text-paper hover:bg-loud hover:text-ink">Tentang</Link>
          <Link to="/admin/login" className="rounded-xl border-2 border-main-deep bg-loud px-3 py-1.5 text-ink">Admin</Link>
        </nav>
      </div>
    </footer>
  );
}
