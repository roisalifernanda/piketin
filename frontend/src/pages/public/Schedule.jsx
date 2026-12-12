import { CalendarCheck, Download } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { MaskReveal } from '../../components/common/AnimatedTitle';
import ScheduleCard from '../../components/common/ScheduleCard';
import SearchBar from '../../components/common/SearchBar';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Skeleton from '../../components/feedback/Skeleton';
import Button from '../../components/ui/Button';
import { api } from '../../services/api';
import { DAYS, getTodayDayName } from '../../utils/days';
import { useRefetchOnFocus } from '../../utils/useRefetchOnFocus';

export default function Schedule() {
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const todayName = getTodayDayName();

  const fetchSchedules = useCallback(() => {
    return api.getPublicSchedules()
      .then((res) => {
        setGroups(Array.isArray(res?.data) ? res.data : []);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  useRefetchOnFocus(fetchSchedules);

  const query = search.trim().toLowerCase();

  const jumpToToday = () => {
    if (!todayName) return;
    const el = document.getElementById(`hari-${todayName}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="page-fade relative space-y-7">
      <img
        src="/assets/images/sticker-star.svg"
        alt=""
        aria-hidden="true"
        className="sticker-float pointer-events-none absolute -top-4 right-4 hidden h-11 w-11 sm:block"
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <MaskReveal className="text-4xl font-extrabold text-paper">
            Jadwal Piket
          </MaskReveal>
          <p className="mt-1 text-sm text-paper/80">
            Daftar kelompok piket kelas dari Senin sampai Sabtu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {todayName && (
            <Button variant="secondary" onClick={jumpToToday}>
              <CalendarCheck className="h-4 w-4" />
              Hari Ini
            </Button>
          )}
          <a href={api.getSchedulePdfUrl()} target="_blank" rel="noreferrer">
            <Button variant="primary">
              <Download className="h-4 w-4" />
              Unduh Jadwal
            </Button>
          </a>
        </div>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Cari nama siswa di kelompok..."
        className="max-w-md"
      />

      <ErrorMessage message={error} />

      {loading ? (
        <Skeleton rows={4} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {DAYS.map((day, idx) => {
            const group = groups.find((g) => g.day === day) || null;
            const members = (group?.members ?? []).filter((m) =>
              !query || m.student_name?.toLowerCase().includes(query)
            );
            return (
              <ScheduleCard
                key={day}
                id={`hari-${day}`}
                day={day}
                group={group}
                members={members}
                colorIndex={idx}
                isToday={day === todayName}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
