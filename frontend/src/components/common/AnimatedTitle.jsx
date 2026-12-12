import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

export function MaskReveal({ children, underline = false, align = 'left', className = '' }) {
  const reduced = useReducedMotion();
  const wrapperRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const isCenter = align === 'center';

  useEffect(() => {
    if (reduced || revealed) return;
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced, revealed]);

  const heading = (
    <div ref={wrapperRef} className="overflow-hidden">
      <h2
        className={`${isCenter ? 'text-center' : ''} ${
          revealed && !reduced ? 'mask-reveal-active' : ''
        } ${className}`}
      >
        {children}
      </h2>
    </div>
  );

  if (!underline) return heading;

  return (
    <div className={isCenter ? 'flex flex-col items-center text-center' : 'text-left'}>
      {heading}
      <span
        aria-hidden="true"
        className={`mt-2.5 block h-1.5 w-16 rounded-full bg-loud ${isCenter ? 'mx-auto' : ''}`}
      />
    </div>
  );
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function ScrambleText({ text, className = '' }) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduced) {
      return;
    }

    let frame = 0;
    const totalFrames = text.length * 2;
    const timer = setInterval(() => {
      frame += 1;
      const locked = Math.floor(frame / 2);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < locked) return text[idx];
          return CHARS[(frame + idx * 7) % CHARS.length];
        })
        .join('');

      setDisplay(next);
      if (frame >= totalFrames) {
        setDisplay(text);
        clearInterval(timer);
      }
    }, 35);

    return () => clearInterval(timer);
  }, [text, reduced]);

  return <span className={className}>{reduced ? text : display}</span>;
}
