import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/feedback/ConfirmDialog';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Skeleton from '../../components/feedback/Skeleton';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import { api } from '../../services/api';
import { DAYS } from '../../utils/days';

const DAY_FILTERS = ['Semua', ...DAYS];

export default function ManageSchedule() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [dayFilter, setDayFilter] = useState('Semua');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async (targetDay = dayFilter, targetPage = page) => {
    try {
      const res = await api.getAdminSchedules({ day: targetDay, page: targetPage });
      setRows(Array.isArray(res?.data) ? res.data : []);
      setMeta(res?.meta ?? { current_page: 1, last_page: 1, total: 0 });
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.getAdminSchedules({ day: dayFilter, page })
      .then((res) => {
        if (active) {
          setRows(Array.isArray(res?.data) ? res.data : []);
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
  }, [dayFilter, page]);

  const handleDayChange = (day) => {
    if (day === dayFilter) return;
    setLoading(true);
    setDayFilter(day);
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setLoading(true);
    setPage(nextPage);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteScheduleMember(deleteTarget.id);
      setDeleteTarget(null);
      await loadData(dayFilter, page);
    } catch (err) {
      setDeleteTarget(null);
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-fade space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-paper">Kelola Jadwal Kelompok</h1>
          <p className="text-sm text-paper/75">
            Atur kelompok piket harian Senin sampai Jumat. Satu baris menampilkan satu anggota.
          </p>
        </div>
        <Button onClick={() => navigate('/admin/jadwal/tambah')}>
          <Plus className="h-4 w-4" />
          Tambah Jadwal
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {DAY_FILTERS.map((day) => {
          const active = dayFilter === day;
          return (
            <button
              key={day}
              type="button"
              onClick={() => handleDayChange(day)}
              className={`rounded-full border-2 border-main-deep px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                active
                  ? 'bg-loud text-ink'
                  : 'bg-main-light text-paper hover:border-loud'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Skeleton rows={4} />
      ) : (
        <>
          <Table
            columns={['Hari', 'Siswa', 'Jabatan', 'Jam', 'Status', 'Aksi']}
            emptyMessage="Belum ada anggota jadwal pada hari ini."
          >
            {rows.length > 0 &&
              rows.map((item) => (
                <tr key={item.id} className="hover:bg-main/40">
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">{item.day}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium">
                    {item.absent_number}. {item.student_name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge status={item.role} showIcon />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{item.duty_time}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge status={item.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        onClick={() => navigate(`/admin/jadwal/ubah/${encodeURIComponent(item.day)}`)}
                        className="px-2.5 py-1.5 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Ubah
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setDeleteTarget(item)}
                        className="px-2.5 py-1.5 text-xs"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </Button>
                    </div>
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Yakin hapus ${deleteTarget?.student_name} dari kelompok hari ${deleteTarget?.day}?`}
      />
    </div>
  );
}
