import Spinner from '../feedback/Spinner';

const VARIANTS = {
  primary: 'bg-loud text-ink font-bold',
  secondary: 'bg-second text-ink font-bold',
  outline: 'bg-main-light text-paper font-semibold',
  danger: 'bg-red-500 text-white font-bold',
};

export default function Button({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`btn-piketin inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${VARIANTS[variant] ?? VARIANTS.primary} ${className}`}
      {...props}
    >
      {loading && <Spinner size={16} />}
      {children}
    </button>
  );
}
