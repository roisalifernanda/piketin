import { ArrowRight, Sparkles } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { MaskReveal, ScrambleText } from '../../components/common/AnimatedTitle';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Skeleton from '../../components/feedback/Skeleton';
import Button from '../../components/ui/Button';
import { api } from '../../services/api';
import { DAYS, getTodayDayName } from '../../utils/days';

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
  'bg-second text-ink card-neo md:col-span-2',
  'bg-loud text-ink card-neo-pink md:col-span-1',
  'bg-main-light text-paper card-neo md:col-span-1',
  'bg-second-soft text-ink card-neo md:col-span-2',
  'bg-main-light text-paper card-neo-pink md:col-span-2',
  'bg-loud-soft text-ink card-neo-pink md:col-span-1',
];

function formatMemberPreview(members) {
  if (members.length === 0) return 'Belum ada anggota.';
  const firstThree = members.slice(0, 3).map((m) => m.student_name).join(', ');
  const extra = members.length - 3;
  return extra > 0 ? `${firstThree}, +${extra} lainnya` : firstThree;
}

export default function Home() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const todayName = getTodayDayName();
  const typedWord = useTypingKeyword();
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const stickerY = useTransform(scrollY, [0, 500], [0, reduced ? 0 : -28]);

  useEffect(() => {
    let active = true;
    api.getPublicSchedules()
      .then((res) => {
        if (active) setGroups(Array.isArray(res?.data) ? res.data : []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const todayGroup = groups.find((g) => g.day === todayName) || null;
  const todayMembers = todayGroup?.members ?? [];

  return (
    <div className="page-fade space-y-14">
      {/* HERO 2 KOLOM + GILIRAN HARI INI */}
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

          {/* Kartu kecil Giliran Hari Ini menempel di hero */}
          <div className="card-neo bg-loud p-4 text-ink">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold uppercase tracking-wide">
                <ScrambleText text="Giliran Hari Ini" />
              </h2>
              <span className="rounded-full border-2 border-main-deep bg-main px-2.5 py-0.5 text-xs font-bold text-paper">
                {todayGroup ? `${todayGroup.group_name} (${todayGroup.duty_time})` : todayName || 'Libur'}
              </span>
            </div>

            <ErrorMessage message={error} />

            {loading ? (
              <Skeleton rows={1} />
            ) : !todayName ? (
              <p className="text-sm font-semibold">Hari Minggu libur piket. Selamat istirahat!</p>
            ) : todayMembers.length === 0 ? (
              <p className="text-sm font-semibold">Belum ada anggota piket hari {todayName}.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {todayMembers.map((member) => (
                  <div
                    key={member.id}
                    className="rounded-xl border-2 border-main-deep bg-main px-3 py-1.5 text-xs font-bold text-paper"
                  >
                    {member.student_name} &middot; <span className="text-loud">{member.job}</span>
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

      {/* PITA TEKS BERJALAN */}
      <section aria-label="Pita info" className="-mx-4 overflow-hidden border-y-4 border-main-deep bg-loud py-3 text-ink sm:-mx-6">
        <div className="marquee-track font-display text-base font-extrabold tracking-wide sm:text-lg">
          <span>{MARQUEE_TEXT}</span>
          <span>{MARQUEE_TEXT}</span>
          <span>{MARQUEE_TEXT}</span>
        </div>
      </section>

      {/* JADWAL MINGGU INI (ringkas: jumlah anggota + 3 nama +N lainnya) */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <MaskReveal className="text-3xl font-extrabold text-paper">
            Jadwal Minggu Ini
          </MaskReveal>
          <Link to="/jadwal" className="text-sm font-bold text-loud underline">
            Lihat detail &rarr;
          </Link>
        </div>

        {loading ? (
          <Skeleton rows={3} />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {DAYS.map((day, idx) => {
              const group = groups.find((g) => g.day === day);
              const members = group?.members ?? [];
              const isToday = day === todayName;
              return (
                <motion.div
                  key={day}
                  initial={reduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18, delay: idx * 0.04 }}
                  className={`card-hover p-5 ${WEEK_STYLES[idx % WEEK_STYLES.length]}`}
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-2xl font-extrabold">{day}</h3>
                    {isToday ? (
                      <span className="rounded-full border-2 border-main-deep bg-main px-2.5 py-0.5 text-xs font-extrabold text-loud">
                        HARI INI
                      </span>
                    ) : (
                      <span className="text-xs font-bold opacity-85">{members.length} anggota</span>
                    )}
                  </div>
                  <p className="text-sm font-semibold leading-relaxed">
                    {formatMemberPreview(members)}
                  </p>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* CARA PAKAI */}
      <section className="space-y-5">
        <MaskReveal className="text-3xl font-extrabold text-paper">
          Cara Pakai
        </MaskReveal>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            { num: '01', title: 'Lihat Jadwal', desc: 'Buka menu Jadwal dan cari namamu untuk tahu kelompok dan tugas piket.', bg: 'bg-main-light text-paper card-neo' },
            { num: '02', title: 'Cek Giliran', desc: 'Lihat kartu menyala untuk tahu kelompok yang bertugas hari ini.', bg: 'bg-second text-ink card-neo' },
            { num: '03', title: 'Piket & Tercatat', desc: 'Jalankan tugas tepat waktu, lalu pengurus mencatatnya di Riwayat.', bg: 'bg-loud text-ink card-neo-pink' },
          ].map((step, idx) => (
            <motion.div
              key={step.num}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 250, damping: 18, delay: idx * 0.06 }}
              className={`card-hover relative p-6 ${step.bg}`}
            >
              <span className="font-display text-5xl font-extrabold leading-none opacity-90">
                {step.num}
              </span>
              <h3 className="mt-3 text-xl font-extrabold">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed opacity-90">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
