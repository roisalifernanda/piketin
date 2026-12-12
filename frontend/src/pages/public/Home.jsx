import { ArrowRight, CalendarOff, Plus, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { MaskReveal, ScrambleText } from '../../components/common/AnimatedTitle';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Skeleton from '../../components/feedback/Skeleton';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { api } from '../../services/api';
import { DAYS, getInitials, getWibNowInfo } from '../../utils/days';
import { useRefetchOnFocus } from '../../utils/useRefetchOnFocus';

const KEYWORDS = ['rapi', 'bersih', 'tepat waktu'];
const MARQUEE_TEXT = 'PIKET TEPAT WAKTU • KELAS BERSIH BARENG • CEK GILIRAN HARI INI • NO MALES-MALES • ';

function useTypingKeyword() {
  const reduced = useReducedMotion();
  const [wordIdx, setWordIdx] = useState(0);
  const [charCount, setCharCount] = useState(KEYWORDS[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduced) return;

    const current = KEYWORDS[wordIdx];
    const delay = deleting ? 55 : charCount === current.length ? 1400 : 90;

    const timer = setTimeout(() => {
      if (!deleting && charCount < current.length) {
        setCharCount((c) => c + 1);
      } else if (!deleting && charCount === current.length) {
        setDeleting(true);
      } else if (deleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setWordIdx((i) => (i + 1) % KEYWORDS.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [wordIdx, charCount, deleting, reduced]);

  return reduced ? KEYWORDS[0] : KEYWORDS[wordIdx].slice(0, charCount);
}

const WEEK_STYLES = [
  'bg-second text-ink card-neo',
  'bg-main-light text-paper card-neo-pink',
  'bg-loud-soft text-ink card-neo-pink',
  'bg-second-soft text-ink card-neo',
  'bg-main-light text-paper card-neo',
];

const AVATAR_BG = ['bg-loud text-ink', 'bg-second text-ink', 'bg-main-light text-loud'];

function sortKetuaFirst(members) {
  return [...members].sort((a, b) => {
    if (a.role === b.role) return 0;
    return a.role === 'Ketua' ? -1 : 1;
  });
}

const FAQ_ITEMS = [
  {
    question: 'Bagaimana cara melihat jadwal?',
    answer: 'Buka menu Jadwal dan cari namamu untuk tahu kelompok dan jabatan piket.',
  },
  {
    question: 'Bagaimana cara cek giliran hari ini?',
    answer: 'Lihat kartu menyala untuk tahu kelompok yang bertugas hari ini.',
  },
  {
    question: 'Bagaimana cara piket dan pencatatannya?',
    answer: 'Jalankan piket tepat waktu, lalu pengurus mencatatnya di Riwayat.',
  },
];

export default function Home() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const wib = getWibNowInfo();
  const todayName = wib.dayName;
  const holidayDay = wib.shortDay === 'Sat' ? 'Sabtu' : 'Minggu';
  const typedWord = useTypingKeyword();
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const stickerY = useTransform(scrollY, [0, 500], [0, reduced ? 0 : -28]);

  const fetchSchedules = useCallback(() => {
    return api.getPublicSchedules()
      .then((res) => {
        setGroups(Array.isArray(res?.data) ? res.data : []);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  useRefetchOnFocus(fetchSchedules);

  const todayGroup = todayName ? groups.find((g) => g.day === todayName) || null : null;
  const todayMembers = sortKetuaFirst(todayGroup?.members ?? []);

  return (
    <div className="page-fade space-y-14">
      <section className="relative grid items-center gap-8 rounded-3xl border-3 border-main-deep bg-main-light p-6 shadow-[8px_8px_0_0_#FF5CA8] sm:p-10 lg:grid-cols-12">
        <motion.img
          src="/assets/images/sticker-star.svg"
          alt=""
          aria-hidden="true"
          style={{ y: stickerY }}
          className="sticker-float pointer-events-none absolute -top-5 -left-4 hidden h-12 w-12 sm:block"
        />
        <motion.img
          src="/assets/images/sticker-bolt.svg"
          alt=""
          aria-hidden="true"
          style={{ y: stickerY }}
          className="sticker-float pointer-events-none absolute -bottom-5 right-8 hidden h-12 w-12 sm:block"
        />

        <div className="space-y-5 lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-main-deep bg-second px-3.5 py-1 text-xs font-extrabold text-ink">
            <Sparkles className="h-3.5 w-3.5" />
            JADWAL PIKET KELAS
          </span>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-paper sm:text-5xl">
            Bikin piket kelas lebih{' '}
            <span className="inline-block rounded-xl border-2 border-main-deep bg-loud px-2.5 py-0.5 text-ink">
              {typedWord}
              <span className="ml-0.5 inline-block animate-pulse">|</span>
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-paper/85">
            Cek giliran harianmu dalam hitungan detik, tanpa tanya-tanya lagi di grup kelas.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/jadwal">
              <Button>
                Lihat Jadwal
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Kartu kecil Giliran Hari Ini / Libur */}
          <div className="card-neo bg-loud p-4 text-ink">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold uppercase tracking-wide">
                <ScrambleText text={wib.isWeekend ? 'Libur' : 'Giliran Hari Ini'} />
              </h2>
              <span className="inline-block rotate-3 rounded-xl border-2 border-main-deep bg-second px-3 py-1 font-display text-xs font-extrabold uppercase tracking-wider text-ink shadow-[3px_3px_0_0_#140B2E]">
                {todayName || holidayDay}
              </span>
            </div>

            <ErrorMessage message={error} />

            {loading ? (
              <Skeleton rows={1} />
            ) : wib.isWeekend ? (
              <p className="text-sm font-bold">
                Hari {holidayDay} libur piket. Nikmati akhir pekanmu!
              </p>
            ) : todayMembers.length === 0 ? (
              <p className="text-sm font-semibold">Belum ada anggota piket hari {todayName}.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {todayMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-2 rounded-xl border-2 border-main-deep bg-main px-3 py-1.5 text-xs font-bold text-paper"
                  >
                    <span>{member.student_name}</span>
                    <Badge status={member.role} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="relative flex items-center justify-center lg:col-span-5">
          <div className="relative rounded-3xl border-3 border-main-deep bg-main p-6 shadow-[6px_6px_0_0_#B8FF1F]">
            <img
              src="/assets/images/mascot.svg"
              alt="Maskot Piketin memegang sapu"
              className="mx-auto h-56 w-auto sm:h-64"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 80 24"
              className="mx-auto mt-2 hidden h-5 w-20 sm:block"
            >
              <path
                d="M4 16L16 6L28 16L40 6L52 16L64 6L76 16"
                fill="none"
                stroke="#B8FF1F"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </section>

      <section aria-label="Pita info" className="-mx-4 overflow-hidden border-y-4 border-main-deep bg-loud py-3 text-ink sm:-mx-6">
        <div className="marquee-track font-display text-base font-extrabold tracking-wide sm:text-lg">
          <span>{MARQUEE_TEXT}</span>
          <span>{MARQUEE_TEXT}</span>
          <span>{MARQUEE_TEXT}</span>
        </div>
      </section>

      {/* JADWAL MINGGU INI: 3 kolom desktop, 2 tablet, 1 HP, tinggi sama semua, 5 hari + kotak Libur */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <MaskReveal underline className="text-3xl font-extrabold text-paper">
            Jadwal Minggu Ini
          </MaskReveal>
          <Link to="/jadwal" className="text-sm font-bold text-loud underline">
            Lihat detail &rarr;
          </Link>
        </div>

        {loading ? (
          <Skeleton rows={3} />
        ) : (
          <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DAYS.map((day, idx) => {
              const group = groups.find((g) => g.day === day);
              const members = sortKetuaFirst(group?.members ?? []);
              const isToday = day === todayName;
              const cardStyle = isToday
                ? 'bg-loud text-ink card-neo today-pulse'
                : WEEK_STYLES[idx % WEEK_STYLES.length];

              return (
                <motion.div
                  key={day}
                  initial={reduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18, delay: idx * 0.04 }}
                  className={`card-hover flex h-full flex-col p-5 ${cardStyle}`}
                >
                  <div className="mb-4 flex items-center justify-between gap-2 border-b-2 border-main-deep/25 pb-3">
                    <span className="inline-block -rotate-2 rounded-xl border-2 border-main-deep bg-main px-3 py-1 font-display text-xl font-extrabold text-paper shadow-[3px_3px_0_0_#140B2E]">
                      {day}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isToday && (
                        <span className="rounded-full border-2 border-main-deep bg-second px-2.5 py-1 text-xs font-extrabold text-ink">
                          HARI INI
                        </span>
                      )}
                      <span className="rounded-full border-2 border-main-deep bg-main px-3 py-1 text-xs font-extrabold text-loud whitespace-nowrap">
                        {members.length} anggota
                      </span>
                    </div>
                  </div>

                  {members.length === 0 ? (
                    <p className="text-sm font-medium opacity-75">Belum ada anggota piket.</p>
                  ) : (
                    <ul className="space-y-2">
                      {members.map((member, mIdx) => (
                        <li
                          key={member.id}
                          className="flex items-center justify-between gap-2 rounded-xl border-2 border-main-deep bg-main px-3 py-2 text-paper"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-main-deep font-display text-[11px] font-extrabold ${AVATAR_BG[mIdx % AVATAR_BG.length]}`}
                            >
                              {getInitials(member.student_name)}
                            </span>
                            <span className="min-w-0 break-words text-xs font-bold leading-snug sm:text-sm">
                              {member.student_name}
                            </span>
                          </div>

                          <Badge status={member.role} showIcon className="shrink-0" />
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              );
            })}

            {/* Kotak ke-6: Kartu dekoratif Sabtu & Minggu Libur */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.2 }}
              className="card-neo-pink card-hover flex h-full flex-col justify-between bg-main-light p-5 text-paper"
            >
              <div className="mb-4 flex items-center justify-between gap-2 border-b-2 border-main-deep/40 pb-3">
                <span className="inline-block -rotate-2 rounded-xl border-2 border-main-deep bg-second px-3 py-1 font-display text-xl font-extrabold text-ink shadow-[3px_3px_0_0_#140B2E]">
                  Sabtu &amp; Minggu
                </span>
                <span className="rounded-full border-2 border-main-deep bg-main px-3 py-1 text-xs font-extrabold text-loud">
                  Libur
                </span>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-loud/60 bg-main p-6 text-center">
                <CalendarOff className="h-10 w-10 text-loud" />
                <p className="font-display text-lg font-extrabold text-paper">
                  Sabtu dan Minggu: Libur
                </p>
                <p className="text-xs leading-relaxed text-paper/75">
                  Tidak ada jadwal piket di akhir pekan. Istirahat yang cukup untuk hari Senin!
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </section>

      <section className="space-y-6">
        <MaskReveal underline className="text-3xl font-extrabold text-paper">
          Pertanyaan yang Sering Ditanya (FAQ)
        </MaskReveal>

        <div className="divide-y-3 divide-main-deep border-y-3 border-main-deep">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.question} className="py-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left font-display text-lg font-extrabold text-paper transition-colors hover:text-loud focus:outline-none focus-visible:ring-2 focus-visible:ring-loud sm:text-xl cursor-pointer"
                >
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-main-deep transition-transform duration-200 ${
                      isOpen ? 'rotate-45 bg-loud text-ink' : 'bg-main-light text-loud'
                    }`}
                  >
                    <Plus className="h-5 w-5" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${idx}`}
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reduced ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.22, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pr-12 text-sm leading-relaxed text-paper/85 sm:text-base">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
