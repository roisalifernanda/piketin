import { FileSpreadsheet, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import SearchBar from '../../components/common/SearchBar';
import ConfirmDialog from '../../components/feedback/ConfirmDialog';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Modal from '../../components/feedback/Modal';
import Skeleton from '../../components/feedback/Skeleton';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Table from '../../components/ui/Table';
import { api } from '../../services/api';

const INITIAL_FORM = { absent_number: '', name: '', gender: 'L', status: 'Aktif' };

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [bulkOpen, setBulkOpen] = useState(false);
  const [rawText, setRawText] = useState('');
  const [bulkMessage, setBulkMessage] = useState('');
  const [bulkSaving, setBulkSaving] = useState(false);
  const [bulkError, setBulkError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadStudents = useCallback(async () => {
    try {
      const res = await api.getStudents(search);
      setStudents(res?.data ?? []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    let active = true;
    api.getStudents(search)
      .then((res) => {
        if (active) {
          setStudents(res?.data ?? []);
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
  }, [search]);

  const openAdd = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditing(student);
    setForm({
      absent_number: String(student.absent_number),
      name: student.name,
      gender: student.gender,
      status: student.status,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...form, absent_number: Number(form.absent_number) };
      if (editing) {
        await api.updateStudent(editing.id, payload);
      } else {
        await api.createStudent(payload);
      }
      setModalOpen(false);
      await loadStudents();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    setBulkSaving(true);
    setBulkError('');
    setBulkMessage('');
    try {
      const res = await api.bulkCreateStudents(rawText);
      setBulkMessage(res.message);
      setRawText('');
      setBulkOpen(false);
      await loadStudents();
    } catch (err) {
      setBulkError(err.message);
    } finally {
      setBulkSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteStudent(deleteTarget.id);
      setDeleteTarget(null);
      await loadStudents();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-fade space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-paper">Kelola Siswa</h1>
          <p className="text-sm text-paper/75">Tambah satu per satu atau tempel daftar dari Excel.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" onClick={() => { setBulkError(''); setBulkOpen(true); }}>
            <FileSpreadsheet className="h-4 w-4" />
            Tempel dari Excel
          </Button>
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Tambah Siswa
          </Button>
        </div>
      </div>

      {bulkMessage && (
        <div className="rounded-2xl border-2 border-main-deep bg-loud px-4 py-3 text-sm font-bold text-ink">
          {bulkMessage}
        </div>
      )}

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Cari nama siswa..."
        className="max-w-xs"
      />

      <ErrorMessage message={error} />

      {loading ? (
        <Skeleton rows={4} />
      ) : (
        <Table
          columns={['No. Absen', 'Nama Siswa', 'JK', 'Status', 'Aksi']}
          emptyMessage="Belum ada data siswa."
        >
          {students.length > 0 &&
            students.map((s) => (
              <tr key={s.id} className="hover:bg-loud/10">
                <td className="whitespace-nowrap px-4 py-3 font-semibold">{s.absent_number}</td>
                <td className="whitespace-nowrap px-4 py-3 font-medium">{s.name}</td>
                <td className="whitespace-nowrap px-4 py-3">{s.gender}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <Badge status={s.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => openEdit(s)} className="px-2.5 py-1.5 text-xs">
                      <Pencil className="h-3.5 w-3.5" />
                      Ubah
                    </Button>
                    <Button variant="danger" onClick={() => setDeleteTarget(s)} className="px-2.5 py-1.5 text-xs">
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
        </Table>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Ubah Data Siswa' : 'Tambah Siswa'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <ErrorMessage message={formError} />

          <Input
            id="stud-absent"
            label="Nomor Absen"
            type="number"
            min="1"
            value={form.absent_number}
            onChange={(e) => setForm({ ...form, absent_number: e.target.value })}
            required
          />

          <Input
            id="stud-name"
            label="Nama Siswa"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <Select
            id="stud-gender"
            label="Jenis Kelamin"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
          >
            <option value="L">L (Laki-laki)</option>
            <option value="P">P (Perempuan)</option>
          </Select>

          {editing && (
            <Select
              id="stud-status"
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </Select>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit" loading={saving}>Simpan</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title="Tambah Banyak Siswa (Tempel dari Excel)"
      >
        <form onSubmit={handleBulkSubmit} className="space-y-4">
          <ErrorMessage message={bulkError} />
          <p className="text-xs leading-relaxed text-paper/80">
            Tempel baris dari Excel dengan urutan kolom: <strong>Nomor Absen</strong>, <strong>Nama</strong>, <strong>Jenis Kelamin (L atau P)</strong>.
          </p>
          <textarea
            rows={6}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={"1\tAndi Pratama\tL\n2\tBunga Lestari\tP"}
            required
            className="w-full rounded-xl border-2 border-main-deep bg-main p-3 text-sm text-paper placeholder:text-paper/45 focus:outline-none focus:ring-2 focus:ring-loud"
          />
          <div className="flex justify-end gap-2.5">
            <Button variant="outline" onClick={() => setBulkOpen(false)}>Batal</Button>
            <Button type="submit" loading={bulkSaving}>Proses Daftar</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Menghapus "${deleteTarget?.name}" akan ikut menghapus semua jadwal dan riwayat piket siswa ini. Data tidak bisa dikembalikan. Lanjutkan?`}
      />
    </div>
  );
}
