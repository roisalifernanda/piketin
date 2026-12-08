import { CheckCircle2, Clock, FileText } from 'lucide-react';

const BADGE_CONFIG = {
  Aktif: { style: 'bg-loud text-ink border-main-deep', Icon: CheckCircle2 },
  'Sudah piket': { style: 'bg-loud text-ink border-main-deep', Icon: CheckCircle2 },
  Izin: { style: 'bg-second text-ink border-main-deep', Icon: FileText },
  Nonaktif: { style: 'bg-neutral-300 text-ink border-main-deep', Icon: Clock },
  'Belum piket': { style: 'bg-main text-paper border-loud', Icon: Clock },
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
