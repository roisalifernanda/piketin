export default function Skeleton({ rows = 3, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`} aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 w-full animate-pulse rounded-2xl border-2 border-main-deep bg-main-light/80"
        />
      ))}
    </div>
  );
}
