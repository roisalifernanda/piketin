import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { api } from '../../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.login({ username, password });
      sessionStorage.removeItem('piketin_admin_reminder_dismissed');
      navigate('/admin/jadwal', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-main px-4 py-10">
      <div className="page-fade w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link to="/">
            <img src="/assets/icons/logo.svg" alt="Piketin" className="h-10 w-auto" />
          </Link>
        </div>

        <Card>
          <h1 className="mb-1 text-2xl font-bold text-paper">Masuk Admin</h1>
          <p className="mb-5 text-sm text-paper/75">
            Masuk untuk mengelola jadwal, siswa, riwayat, dan pengumuman.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <ErrorMessage message={error} />

            <Input
              id="username"
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username"
              required
              autoComplete="username"
            />

            <Input
              id="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              required
              autoComplete="current-password"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  className="rounded p-1 text-paper/70 hover:text-paper cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />

            <Button type="submit" loading={loading} className="w-full">
              Masuk
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-paper/75">
          <Link to="/" className="underline hover:text-loud">Kembali ke halaman siswa</Link>
        </p>
      </div>
    </div>
  );
}
