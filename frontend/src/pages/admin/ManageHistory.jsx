import { Calendar, Pencil } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import Pagination from '../../components/common/Pagination';
import SearchBar from '../../components/common/SearchBar';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Modal from '../../components/feedback/Modal';
import Skeleton from '../../components/feedback/Skeleton';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Table from '../../components/ui/Table';
import { api } from '../../services/api';
import { getDefaultAdminHistoryDate } from '../../utils/days';

export default function ManageHistory() {
  const [logs, setLogs] = useState([]);
  const [date, setDate] = useState(getDefaultAdminHistoryDate);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(null);
  const [status, setStatus] = useState('Belum diabsen');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const loadLogs = useCallback(async () => {
    try {
      const res = await api.getAdminHistory({ date, search, page });
      setLogs(Array.isArray(res?.data) ? res.data : []);
      setMeta(res?.meta ?? { current_page: 1, last_page: 1, total: 0 });
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [date, search, page]);

  useEffect(() => {
    let active = true;
    api.getAdminHistory({ date, search, page })
      .then((res) => {
        if (active) {
          setLogs(Array.isArray(res?.data) ? res.data : []);
          setMeta(res?.meta ?? { current_page: 1, last_page: 1, total: 0 });
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date, search, page]);

  useEffect(() => {
    const onUpdated = () => {
      loadLogs();
    };
    window.addEventListener('piketin:duty-log-updated', onUpdated);
    return () => window.removeEventListener('piketin:duty-log-updated', onUpdated);
  }, [loadLogs]);

  const handleDateChange = (val) => {
    setLoading(true);
    setDate(val);
    setPage(1);
  };

  const handleSearchChange = (val) => {
    setLoading(true);
    setSearch(val);
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setLoading(true);
    setPage(nextPage);
  };

  const openEdit = (log) => {
    setEditing(log);
    setStatus(log.status);
    setNote(log.note ?? '');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await api.updateDutyLog(editing.id, { status, note: note || null });
      setEditing(null);
      await loadLogs();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-fade space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-paper">Riwayat Piket (Admin)</h1>
        <p className="text-sm text-paper/75">
          Catatan piket harian otomatis dibuat saat jam piket mulai. Ubah status dan tulis catatan jika perlu.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Cari nama siswa..."
          className="sm:max-w-xs"
        />

        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 shrink-0 text-loud" />
          <input
            type="date"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            aria-label="Filter tanggal"
            className="rounded-xl border-2 border-main-deep bg-main-light px-3 py-2 text-sm text-paper focus:outline-none focus:ring-2 focus:ring-loud"
          />
          {date && (
            <button
              type="button"
              onClick={() => handleDateChange('')}
              className="rounded-xl border-2 border-main-deep bg-second px-3 py-2 text-xs font-bold text-ink hover:bg-second-soft cursor-pointer"
            >
              Semua
            </button>
          )}
        </div>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Skeleton rows={4} />
      ) : (
        <>
          <Table
            columns={['Tanggal', 'Siswa', 'Jabatan', 'Status', 'Catatan', 'Aksi']}
            emptyMessage="Belum ada riwayat piket pada tanggal ini."
          >
            {logs.length > 0 &&
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-main/40">
                  <td className="whitespace-nowrap px-4 py-3 font-medium">{log.duty_date}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">{log.student_name}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge status={log.role} showIcon />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge status={log.status} showIcon />
                  </td>
                  <td className="px-4 py-3 text-paper/75">{log.note || '-'}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Button variant="outline" onClick={() => openEdit(log)} className="px-2.5 py-1.5 text-xs">
                      <Pencil className="h-3.5 w-3.5" />
                      Ubah
                    </Button>
                  </td>
                </tr>
              ))}
          </Table>

          <Pagination
            currentPage={meta.current_page}
            lastPage={meta.last_page}
            onPageChange={handlePageChange}
          />
        </>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Ubah Status Piket">
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="rounded-xl border-2 border-main-deep bg-main px-3.5 py-2.5 text-sm">
              <p className="font-semibold text-paper">{editing.student_name}</p>
              <p className="text-paper/75">{editing.duty_date} &middot; {editing.role}</p>
            </div>

            <Select
              id="log-status"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Belum diabsen">Belum diabsen</option>
              <option value="Sudah piket">Sudah piket</option>
              <option value="Tidak piket">Tidak piket</option>
              <option value="Izin">Izin</option>
            </Select>

            <Input
              id="log-note"
              label="Catatan (opsional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Sakit / Izin acara keluarga"
            />

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Batal</Button>
              <Button type="submit" loading={saving}>Simpan</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
