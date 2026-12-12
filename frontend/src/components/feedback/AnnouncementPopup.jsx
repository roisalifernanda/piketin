import { CalendarOff, Megaphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { getWibNowInfo } from '../../utils/days';
import Button from '../ui/Button';
import Modal from './Modal';

const STORAGE_KEY = 'piketin_popup_seen';

export default function AnnouncementPopup() {
  const wib = getWibNowInfo();
  const isHoliday = wib.isWeekend;
  const holidayLabel = wib.shortDay === 'Sat' ? 'Sabtu' : 'Minggu';

  const [announcements, setAnnouncements] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(STORAGE_KEY)) return;

    let active = true;
    api.getPublicAnnouncements()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data.filter((item) => item?.id) : [];
        if (isHoliday || list.length > 0) {
          setAnnouncements(list);
          setOpen(true);
        }
      })
      .catch(() => {
        if (active && isHoliday) {
          setOpen(true);
        }
      });

    return () => {
      active = false;
    };
  }, [isHoliday]);

  const handleClose = () => {
    sessionStorage.setItem(STORAGE_KEY, '1');
    setOpen(false);
  };

  if (!open) return null;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isHoliday ? 'Informasi Hari Libur' : 'Pengumuman Kelas'}
    >
      <div className="max-h-80 space-y-4 overflow-y-auto pr-1">
        {isHoliday && (
          <div className="rounded-2xl border-2 border-main-deep bg-loud p-4 text-ink">
            <div className="mb-1 flex items-center gap-2 font-extrabold">
              <CalendarOff className="h-4 w-4 shrink-0" />
              <span>Hari {holidayLabel} Libur Piket</span>
            </div>
            <p className="text-sm font-medium leading-relaxed">
              Tidak ada jadwal piket hari ini. Jadwal piket berjalan Senin sampai Jumat.
            </p>
          </div>
        )}

        {announcements.map((item) => (
          <div key={item.id} className="rounded-2xl border-2 border-main-deep bg-second p-4 text-ink">
            <div className="mb-1 flex items-center gap-2 font-bold">
              <Megaphone className="h-4 w-4 shrink-0" />
              <span>{item.title}</span>
            </div>
            <p className="text-sm leading-relaxed">{item.content}</p>
            <p className="mt-2 text-xs font-semibold opacity-75">Berlaku sampai: {item.end_date}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <Button onClick={handleClose}>Tutup</Button>
      </div>
    </Modal>
  );
}
