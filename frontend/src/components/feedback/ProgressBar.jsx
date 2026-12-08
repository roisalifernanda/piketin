export default function ProgressBar({ active = false }) {
  if (!active) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1.5 overflow-hidden bg-main-deep">
      <div className="top-progress-bar h-full w-1/3 bg-loud" />
    </div>
  );
}
