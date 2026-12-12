import { CheckCircle2, Clock, Crown, FileText, User, XCircle } from 'lucide-react';

const BADGE_CONFIG = {
  Aktif: { style: 'bg-loud text-ink border-main-deep', Icon: CheckCircle2 },
  Nonaktif: { style: 'bg-neutral-300 text-ink border-main-deep', Icon: Clock },
  'Belum diabsen': { style: 'bg-neutral-500 text-white border-main-deep', Icon: Clock },
  'Sudah piket': { style: 'bg-loud text-ink border-main-deep', Icon: CheckCircle2 },
  'Tidak piket': { style: 'bg-second text-ink border-main-deep', Icon: XCircle },
  Izin: { style: 'bg-neutral-200 text-ink border-main-deep', Icon: FileText },
  Ketua: { style: 'bg-loud text-ink border-main-deep', Icon: Crown },
  Anggota: { style: 'bg-second text-ink border-main-deep', Icon: User },
};

export default function Badge({ status, showIcon = false, className = '' }) {
  const config = BADGE_CONFIG[status] ?? { style: 'bg-main text-paper border-paper', Icon: Clock };
  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold whitespace-nowrap ${config.style} ${className}`}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      {status}
    </span>
  );
}
