import { ArrowLeft, ChevronDown, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Skeleton from '../../components/feedback/Skeleton';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { api } from '../../services/api';
import { DAYS } from '../../utils/days';

function StudentSearchSelect({ value, students, takenIds, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = students.find((s) => String(s.id) === String(value));
  const options = students.filter((s) => {
    const isTakenElsewhere = takenIds.has(String(s.id)) && String(s.id) !== String(value);
    if (isTakenElsewhere) return false;
    if (!query.trim()) return true;
    const label = `${s.absent_number}. ${s.name}`.toLowerCase();
    return label.includes(query.trim().toLowerCase());
  });

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border-2 border-main-deep bg-main px-3.5 py-2.5 text-left text-sm text-paper focus:outline-none focus:ring-2 focus:ring-loud cursor-pointer"
      >
        <span className="truncate">
          {selected ? `${selected.absent_number}. ${selected.name}` : 'Pilih siswa...'}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-paper/70" />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1 rounded-xl border-2 border-main-deep bg-main-light p-2 shadow-[4px_4px_0_0_#140B2E]">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik nama atau nomor absen..."
            autoFocus
            className="mb-2 w-full rounded-lg border border-main-deep bg-main px-2.5 py-1.5 text-xs text-paper placeholder:text-paper/45 focus:outline-none focus:ring-2 focus:ring-loud"
          />
          <div className="max-h-44 overflow-y-auto space-y-1">
            {options.length === 0 ? (
              <p className="px-2 py-2 text-xs text-paper/60">Tidak ada siswa tersedia.</p>
            ) : (
              options.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onChange(String(s.id));
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium cursor-pointer ${
                    String(s.id) === String(value)
                      ? 'bg-loud font-bold text-ink'
                      : 'text-paper hover:bg-main'
                  }`}
                >
                  {s.absent_number}. {s.name}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ScheduleForm() {
  const { day: paramDay } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(paramDay);

  const [day, setDay] = useState(paramDay || 'Senin');
  const [groupName, setGroupName] = useState(`Kelompok ${paramDay || 'Senin'}`);
  const [dutyTime, setDutyTime] = useState('07:00');
  const [status, setStatus] = useState('Aktif');
  const [members, setMembers] = useState([{ student_id: '', job: '' }]);

  const [availableStudents, setAvailableStudents] = useState([]);
  const [jobSuggestions, setJobSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.getScheduleFormMeta(day)
      .then((res) => {
        if (!active) return;
        const d = res?.data;
        setAvailableStudents(d?.available_students ?? []);
        setJobSuggestions(d?.job_suggestions ?? []);
        if (d?.group) {
          setGroupName(d.group.group_name);
          setDutyTime(d.group.duty_time);
          setStatus(d.group.status);
          setMembers(
            d.group.members.length > 0
              ? d.group.members.map((m) => ({ student_id: String(m.student_id), job: m.job }))
              : [{ student_id: '', job: '' }]
          );
        } else {
          setGroupName(`Kelompok ${day}`);
          setDutyTime('07:00');
          setStatus('Aktif');
          setMembers([{ student_id: '', job: '' }]);
        }
        setError('');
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
  }, [day]);

  const takenIds = new Set(members.map((m) => String(m.student_id)).filter(Boolean));

  const handleDayChange = (nextDay) => {
    setLoading(true);
    setDay(nextDay);
  };

  const addMemberRow = () => {
    setMembers((prev) => [...prev, { student_id: '', job: '' }]);
  };

  const removeMemberRow = (idx) => {
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateMemberRow = (idx, field, val) => {
    setMembers((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validMembers = members.filter((m) => m.student_id && m.job.trim());
    if (validMembers.length === 0) {
      setError('Tambahkan minimal 1 anggota lengkap dengan siswa dan job.');
      return;
    }
    if (validMembers.length !== members.length) {
      setError('Pastikan semua baris anggota sudah memilih siswa dan mengisi job.');
      return;
    }

    setSaving(true);
    try {
      await api.saveScheduleGroup({
        day,
        group_name: groupName,
        duty_time: dutyTime,
        status,
        members: validMembers.map((m) => ({
          student_id: Number(m.student_id),
          job: m.job.trim(),
        })),
      });
      navigate('/admin/jadwal');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-fade space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link to="/admin/jadwal" className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-loud hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke daftar jadwal
          </Link>
          <h1 className="text-2xl font-bold text-paper">
            {isEdit ? `Ubah Jadwal Kelompok ${day}` : 'Tambah / Atur Jadwal Kelompok'}
          </h1>
        </div>
      </div>

      {loading ? (
        <Skeleton rows={4} />
      ) : (
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            <ErrorMessage message={error} />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Select
                id="group-day"
                label="Hari"
                value={day}
                disabled={isEdit}
                onChange={(e) => handleDayChange(e.target.value)}
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </Select>

              <Input
                id="group-name"
                label="Nama Kelompok"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />

              <Input
                id="group-time"
                label="Jam Piket"
                type="time"
                value={dutyTime}
                onChange={(e) => setDutyTime(e.target.value)}
                required
              />

              <Select
                id="group-status"
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </Select>
            </div>

            <div className="space-y-3 border-t-2 border-main-deep pt-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-paper">Daftar Anggota Kelompok</h2>
                  <p className="text-xs text-paper/70">
                    Dropdown hanya menampilkan siswa yang belum masuk kelompok hari lain.
                  </p>
                </div>
                <Button variant="secondary" onClick={addMemberRow}>
                  <Plus className="h-4 w-4" />
                  Tambah anggota
                </Button>
              </div>

              <datalist id="job-suggestions">
                {jobSuggestions.map((job) => (
                  <option key={job} value={job} />
                ))}
              </datalist>

              <div className="space-y-3">
                {members.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid items-end gap-3 rounded-2xl border-2 border-main-deep bg-main p-4 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5">
                      <label className="mb-1.5 block text-xs font-semibold text-paper">
                        Siswa
                      </label>
                      <StudentSearchSelect
                        value={row.student_id}
                        students={availableStudents}
                        takenIds={takenIds}
                        onChange={(val) => updateMemberRow(idx, 'student_id', val)}
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <Input
                        id={`job-${idx}`}
                        label="Job / Tugas"
                        list="job-suggestions"
                        value={row.job}
                        onChange={(e) => updateMemberRow(idx, 'job', e.target.value)}
                        placeholder="Ketik tugas (mis. Menyapu lantai)"
                        required
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <Button
                        variant="danger"
                        onClick={() => removeMemberRow(idx)}
                        disabled={members.length <= 1}
                        className="w-full"
                      >
                        <Trash2 className="h-4 w-4" />
                        Hapus
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t-2 border-main-deep pt-4">
              <Button variant="outline" onClick={() => navigate('/admin/jadwal')}>
                Batal
              </Button>
              <Button type="submit" loading={saving}>
                Simpan Kelompok
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
