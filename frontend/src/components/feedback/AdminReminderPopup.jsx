import { BellRing } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { api } from '../../services/api';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Modal from './Modal';

const DISMISS_KEY = 'piketin_admin_reminder_dismissed';

export default function AdminReminderPopup() {
  const { pathname } = useLocation();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (sessionStorage.getItem(DISMISS_KEY)) return;

    let active = true;
    api.getAdminReminders()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length > 0) {
          setItems(list);
          setOpen(true);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [pathname]);

  const handleClose = () => {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setOpen(false);
  };

  const handleQuickUpdate = async (item, nextStatus) => {
    setBusyId(item.id);
    try {
      await api.updateDutyLog(item.id, { status: nextStatus, note: null });
      const remaining = items.filter((i) => i.id !== item.id);
      setItems(remaining);
      window.dispatchEvent(new CustomEvent('piketin:duty-log-updated'));
      if (remaining.length === 0) {
        setOpen(false);
      }
    } finally {
      setBusyId(null);
    }
  };

  if (!open || items.length === 0) return null;

  return (
    <Modal open={open} onClose={handleClose} title="Pengingat Absen Piket">
      <p className="mb-3 flex items-center gap-2 text-xs font-medium text-paper/80">
        <BellRing className="h-4 w-4 shrink-0 text-loud" />
        Siswa di bawah ini masih berstatus Belum diabsen (hari ini &amp; 7 hari terakhir):
      </p>

      <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-2.5 rounded-2xl border-2 border-main-deep bg-main p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-loud">{item.duty_date}</span>
                <Badge status={item.role} />
              </div>
              <p className="truncate text-sm font-bold text-paper">{item.student_name}</p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              <Button
                variant="primary"
                loading={busyId === item.id}
                onClick={() => handleQuickUpdate(item, 'Sudah piket')}
                className="px-3 py-1.5 text-xs"
              >
                Sudah
              </Button>
              <Button
                variant="secondary"
                loading={busyId === item.id}
                onClick={() => handleQuickUpdate(item, 'Tidak piket')}
                className="px-3 py-1.5 text-xs"
              >
                Tidak
              </Button>
              <Button
                variant="outline"
                loading={busyId === item.id}
                onClick={() => handleQuickUpdate(item, 'Izin')}
                className="px-3 py-1.5 text-xs"
              >
                Izin
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <Button variant="outline" onClick={handleClose}>
          Tutup
        </Button>
      </div>
    </Modal>
  );
}
