import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Cari nama siswa...', className = '' }) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-paper/70" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border-3 border-main-deep bg-main-light py-3 pl-10 pr-4 text-sm font-medium text-paper placeholder:text-paper/50 shadow-[4px_4px_0_0_#FF5CA8] focus:outline-none focus:ring-2 focus:ring-loud"
      />
    </div>
  );
}
