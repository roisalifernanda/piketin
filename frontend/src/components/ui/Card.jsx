export default function Card({
  children,
  highlight = false,
  hoverable = false,
  shadow = 'lime',
  className = '',
  ...props
}) {
  const shadowClass = shadow === 'pink' ? 'card-neo-pink' : 'card-neo';
  const bgClass = highlight ? 'bg-loud text-ink' : 'bg-main-light text-paper';

  return (
    <div
      className={`${shadowClass} p-5 ${bgClass} ${hoverable ? 'card-hover' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
