import { Clock } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

const CARD_PALETTES = [
  'bg-second text-ink card-neo',
  'bg-main-light text-paper card-neo-pink',
  'bg-loud-soft text-ink card-neo-pink',
  'bg-second-soft text-ink card-neo',
  'bg-main-light text-paper card-neo',
  'bg-second text-ink card-neo',
];

const AVATAR_BG = ['bg-loud text-ink', 'bg-second text-ink', 'bg-main-light text-loud'];

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || '?';
}

export default function ScheduleCard({ day, group, members = [], isToday = false, colorIndex = 0, id }) {
  const reduced = useReducedMotion();
  const paletteClass = isToday
    ? 'bg-loud text-ink card-neo today-pulse md:col-span-2 p-6 sm:p-7'
    : `${CARD_PALETTES[colorIndex % CARD_PALETTES.length]} p-5`;

  return (
    <motion.div
      id={id}
      initial={reduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className={`card-hover relative ${paletteClass}`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b-2 border-main-deep/30 pb-3">
        <div className="space-y-1.5">
          <span className="inline-block -rotate-2 rounded-xl border-2 border-main-deep bg-main px-3.5 py-1 font-display text-2xl font-extrabold text-paper shadow-[3px_3px_0_0_#140B2E]">
            {day}
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span>{group?.group_name || `Kelompok ${day}`}</span>
            {group?.duty_time && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-main-deep bg-main px-2 py-0.5 text-loud">
                <Clock className="h-3 w-3" />
                {group.duty_time}
              </span>
            )}
          </div>
        </div>

        {isToday && (
          <span className="inline-block rotate-3 rounded-xl border-2 border-main-deep bg-second px-3 py-1 font-display text-xs font-extrabold uppercase tracking-wider text-ink shadow-[3px_3px_0_0_#140B2E]">
            HARI INI
          </span>
        )}
      </div>

      {members.length === 0 ? (
        <p className="text-sm font-medium opacity-75">Tidak ada anggota piket.</p>
      ) : (
        <ul className="space-y-2.5">
          {members.map((member, idx) => (
            <li
              key={member.id}
              className="flex items-center justify-between gap-3 rounded-xl border-2 border-main-deep bg-main px-3.5 py-2.5 text-paper"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-main-deep font-display text-xs font-extrabold ${AVATAR_BG[idx % AVATAR_BG.length]}`}
                >
                  {getInitials(member.student_name)}
                </span>
                <span className="truncate font-bold">{member.student_name}</span>
              </div>

              <span className="shrink-0 rounded-full border border-main-deep bg-second px-2.5 py-0.5 text-xs font-extrabold text-ink">
                {member.job}
              </span>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
