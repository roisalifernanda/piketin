import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

export function MaskReveal({ children, className = '' }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <h2 className={className}>{children}</h2>;
  }

  return (
    <div className="overflow-hidden">
      <motion.h2
        initial={{ y: '100%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.h2>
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
