import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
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

const INITIAL_FORM = { title: '', content: '', end_date: '', status: 'Aktif' };

export default function Announcements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    try {
      const res = await api.getAdminAnnouncements();
      setItems(res?.data ?? []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.getAdminAnnouncements()
      .then((res) => {
        if (active) setItems(res?.data ?? []);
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
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title,
      content: item.content,
      end_date: item.end_date,
      status: item.status,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await api.updateAnnouncement(editing.id, form);
      } else {
        await api.createAnnouncement(form);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteAnnouncement(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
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
          <h1 className="text-2xl font-bold text-paper">Pengumuman</h1>
          <p className="text-sm text-paper/75">Pengumuman aktif tampil sebagai pop-up saat siswa membuka website.</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Tambah Pengumuman
        </Button>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Skeleton rows={3} />
      ) : (
        <Table
          columns={['Judul', 'Isi Singkat', 'Dibuat', 'Berakhir', 'Status', 'Aksi']}
          emptyMessage="Belum ada pengumuman."
        >
          {items.length > 0 &&
            items.map((item) => (
              <tr key={item.id} className="hover:bg-loud/10">
                <td className="px-4 py-3 font-semibold">{item.title}</td>
                <td className="max-w-xs truncate px-4 py-3 text-paper/80">{item.content}</td>
                <td className="whitespace-nowrap px-4 py-3 text-xs">{String(item.created_at || '').slice(0, 10)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-xs">{item.end_date}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <Badge status={item.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => openEdit(item)} className="px-2.5 py-1.5 text-xs">
                      <Pencil className="h-3.5 w-3.5" />
                      Ubah
                    </Button>
                    <Button variant="danger" onClick={() => setDeleteTarget(item)} className="px-2.5 py-1.5 text-xs">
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
        title={editing ? 'Ubah Pengumuman' : 'Tambah Pengumuman'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <ErrorMessage message={formError} />

          <Input
            id="ann-title"
            label="Judul"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="ann-content" className="text-sm font-semibold text-paper">Isi</label>
            <textarea
              id="ann-content"
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
              className="w-full rounded-xl border-2 border-main-deep bg-main p-3 text-sm text-paper focus:outline-none focus:ring-2 focus:ring-loud"
            />
          </div>

          <Input
            id="ann-end"
            label="Tanggal Berakhir"
            type="date"
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            required
          />

          {editing && (
            <Select
              id="ann-status"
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Yakin hapus pengumuman "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
