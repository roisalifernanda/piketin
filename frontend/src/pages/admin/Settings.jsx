import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Skeleton from '../../components/feedback/Skeleton';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { api } from '../../services/api';

export default function Settings() {
  const { setAdmin } = useOutletContext();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [displayName, setDisplayName] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  const [classForm, setClassForm] = useState({ class_name: '', school_year: '' });
  const [savingClass, setSavingClass] = useState(false);

  const [rules, setRules] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [newRule, setNewRule] = useState('');
  const [newContact, setNewContact] = useState({ text: '', role: '' });

  const applySettings = (d) => {
    setDisplayName(d?.admin?.display_name ?? '');
    setClassForm({
      class_name: d?.class_setting?.class_name ?? '',
      school_year: d?.class_setting?.school_year ?? '',
    });
    setRules(d?.rules ?? []);
    setContacts(d?.contacts ?? []);
  };

  const loadSettings = async () => {
    try {
      const res = await api.getSettings();
      applySettings(res?.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.getSettings()
      .then((res) => {
        if (active) applySettings(res?.data);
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

  const flash = (msg) => {
    setNotice(msg);
    setError('');
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.updateProfile({ display_name: displayName });
      setAdmin(res.admin);
      flash(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      const res = await api.changePassword(pwForm);
      setPwForm({ current_password: '', new_password: '', new_password_confirmation: '' });
      flash(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const handleClassSave = async (e) => {
    e.preventDefault();
    setSavingClass(true);
    try {
      const res = await api.updateClassSetting(classForm);
      flash(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingClass(false);
    }
  };

  const handleAddRule = async (e) => {
    e.preventDefault();
    try {
      await api.createAboutItem({ type: 'aturan', text: newRule, sort_order: rules.length + 1 });
      setNewRule('');
      await loadSettings();
      flash('Aturan piket ditambahkan.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    try {
      await api.createAboutItem({
        type: 'kontak',
        text: newContact.text,
        role: newContact.role,
        sort_order: contacts.length + 1,
      });
      setNewContact({ text: '', role: '' });
      await loadSettings();
      flash('Kontak pengurus ditambahkan.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteAbout = async (id) => {
    try {
      await api.deleteAboutItem(id);
      await loadSettings();
      flash('Data halaman Tentang dihapus.');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <Skeleton rows={4} />;

  return (
    <div className="page-fade space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-paper">Pengaturan</h1>
        <p className="text-sm text-paper/75">Atur profil Admin, password, info kelas, dan isi halaman Tentang.</p>
      </div>

      <ErrorMessage message={error} />
      {notice && (
        <div className="rounded-2xl border-2 border-main-deep bg-loud px-4 py-3 text-sm font-bold text-ink">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg font-bold">Profil Admin</h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <Input
              id="admin-display"
              label="Nama Tampilan"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
            <Button type="submit" loading={savingProfile}>Simpan Profil</Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-bold">Info Kelas</h2>
          <form onSubmit={handleClassSave} className="space-y-4">
            <Input
              id="class-name"
              label="Nama Kelas"
              value={classForm.class_name}
              onChange={(e) => setClassForm({ ...classForm, class_name: e.target.value })}
              required
            />
            <Input
              id="school-year"
              label="Tahun Ajaran"
              value={classForm.school_year}
              onChange={(e) => setClassForm({ ...classForm, school_year: e.target.value })}
              required
            />
            <Button type="submit" loading={savingClass}>Simpan Info Kelas</Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-bold">Ganti Password</h2>
          <form onSubmit={handlePasswordSave} className="space-y-3">
            <Input
              id="pw-current"
              label="Password Lama"
              type="password"
              value={pwForm.current_password}
              onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
              required
            />
            <Input
              id="pw-new"
              label="Password Baru"
              type="password"
              value={pwForm.new_password}
              onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
              required
            />
            <Input
              id="pw-confirm"
              label="Ulangi Password Baru"
              type="password"
              value={pwForm.new_password_confirmation}
              onChange={(e) => setPwForm({ ...pwForm, new_password_confirmation: e.target.value })}
              required
            />
            <Button type="submit" loading={savingPw}>Ubah Password</Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-bold">Aturan Piket (Halaman Tentang)</h2>
          <ul className="mb-4 space-y-2">
            {rules.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 rounded-xl border-2 border-main-deep bg-main px-3 py-2 text-sm text-paper">
                <span>{r.text}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteAbout(r.id)}
                  aria-label="Hapus aturan"
                  className="rounded p-1 text-second hover:bg-red-500 hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={handleAddRule} className="flex gap-2">
            <input
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              placeholder="Tambah aturan baru..."
              required
              className="flex-1 rounded-xl border-2 border-main-deep bg-main px-3 py-2 text-sm text-paper placeholder:text-paper/45 focus:outline-none focus:ring-2 focus:ring-loud"
            />
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Tambah
            </Button>
          </form>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 text-lg font-bold">Kontak Pengurus Kelas (Halaman Tentang)</h2>
        <div className="mb-4 grid gap-2 sm:grid-cols-2">
          {contacts.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-xl border-2 border-main-deep bg-main px-3.5 py-2.5 text-sm text-paper">
              <div>
                <span className="font-semibold">{c.text}</span>{' '}
                <span className="text-loud">({c.role})</span>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteAbout(c.id)}
                aria-label="Hapus kontak"
                className="rounded p-1 text-second hover:bg-red-500 hover:text-white cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={handleAddContact} className="flex flex-col gap-2 sm:flex-row">
          <input
            value={newContact.text}
            onChange={(e) => setNewContact({ ...newContact, text: e.target.value })}
            placeholder="Nama pengurus"
            required
            className="flex-1 rounded-xl border-2 border-main-deep bg-main px-3 py-2 text-sm text-paper placeholder:text-paper/45 focus:outline-none focus:ring-2 focus:ring-loud"
          />
          <input
            value={newContact.role}
            onChange={(e) => setNewContact({ ...newContact, role: e.target.value })}
            placeholder="Peran (contoh: Ketua Kelas)"
            required
            className="flex-1 rounded-xl border-2 border-main-deep bg-main px-3 py-2 text-sm text-paper placeholder:text-paper/45 focus:outline-none focus:ring-2 focus:ring-loud"
          />
          <Button type="submit">
            <Plus className="h-4 w-4" />
            Tambah Kontak
          </Button>
        </form>
      </Card>
    </div>
  );
}
