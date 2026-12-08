import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ currentPage, lastPage, onPageChange }) {
  if (!lastPage || lastPage <= 1) return null;

  const pages = Array.from({ length: lastPage }, (_, i) => i + 1);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 pt-2" aria-label="Navigasi halaman">
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="inline-flex items-center gap-1 rounded-full border-2 border-main-deep bg-main-light px-3.5 py-2 text-xs font-bold text-paper hover:border-loud disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Sebelumnya
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          className={`h-9 min-w-9 rounded-full border-2 border-main-deep px-3 text-xs font-extrabold transition-transform cursor-pointer ${
            p === currentPage
              ? 'bg-loud text-ink shadow-[2px_2px_0_0_#FF5CA8]'
              : 'bg-main-light text-paper hover:border-loud'
          }`}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage >= lastPage}
        onClick={() => onPageChange(currentPage + 1)}
        className="inline-flex items-center gap-1 rounded-full border-2 border-main-deep bg-main-light px-3.5 py-2 text-xs font-bold text-paper hover:border-loud disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
      >
        Berikutnya
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
