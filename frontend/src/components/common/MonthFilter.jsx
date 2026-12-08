import { Calendar } from 'lucide-react';

export default function MonthFilter({ value, onChange, className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Calendar className="h-4 w-4 shrink-0 text-loud" />
      <input
        type="month"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Filter bulan"
        className="rounded-xl border-2 border-main-deep bg-main-light px-3 py-2 text-sm text-paper focus:outline-none focus:ring-2 focus:ring-loud"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="rounded-xl border-2 border-main-deep bg-second px-3 py-2 text-xs font-bold text-ink hover:bg-second-soft cursor-pointer"
        >
          Semua
        </button>
      )}
    </div>
  );
}
