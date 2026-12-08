export default function Input({
  label,
  id,
  className = '',
  rightElement = null,
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-paper">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={id}
          className={`w-full rounded-xl border-2 border-main-deep bg-main px-3.5 py-2.5 text-sm text-paper placeholder:text-paper/45 focus:outline-none focus:ring-2 focus:ring-loud ${rightElement ? 'pr-10' : ''} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
}
