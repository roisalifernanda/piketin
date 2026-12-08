export default function Select({
  label,
  id,
  children,
  className = '',
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-paper">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-xl border-2 border-main-deep bg-main px-3.5 py-2.5 text-sm text-paper focus:outline-none focus:ring-2 focus:ring-loud ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
