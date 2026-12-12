import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { MaskReveal } from '../../components/common/AnimatedTitle';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Skeleton from '../../components/feedback/Skeleton';
import { api } from '../../services/api';
import { getInitials } from '../../utils/days';
import { useRefetchOnFocus } from '../../utils/useRefetchOnFocus';

const AVATAR_COLORS = [
  'bg-loud text-ink',
  'bg-second text-ink',
  'bg-main text-loud',
];

function OrgCard({ item, index = 0, highlight = false, className = '' }) {
  const hasName = Boolean(item?.name && item.name.trim());
  const displayName = hasName ? item.name.trim() : 'Belum diisi';
  const avatarText = hasName ? getInitials(displayName) : '?';

  return (
    <div
      className={`card-hover flex h-full flex-col items-center gap-2.5 rounded-2xl border-3 border-main-deep p-4 text-center ${
        highlight
          ? 'card-neo bg-loud text-ink'
          : index % 2 === 0
            ? 'card-neo-pink bg-main-light text-paper'
            : 'card-neo bg-main-light text-paper'
      } ${className}`}
    >
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-main-deep font-display text-base font-extrabold ${
          highlight ? 'bg-main text-loud' : AVATAR_COLORS[index % AVATAR_COLORS.length]
        }`}
      >
        {avatarText}
      </div>

      <span
        className={`rounded-full border-2 border-main-deep px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${
          highlight ? 'bg-second text-ink' : 'bg-second text-ink'
        }`}
      >
        {item?.position_label}
      </span>

      <p
        className={`break-words text-sm font-bold leading-snug ${
          !hasName ? 'italic opacity-65' : ''
        }`}
      >
        {displayName}
      </p>
    </div>
  );
}

export default function About() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reduced = useReducedMotion();

  const fetchAbout = useCallback(() => {
    return api.getPublicAbout()
      .then((res) => {
        setData(res?.data ?? null);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchAbout();
  }, [fetchAbout]);

  useRefetchOnFocus(fetchAbout);

  const rules = data?.rules ?? [];
  const organization = data?.organization ?? [];
  const kepalaSekolah = organization.find((o) => o.position_key === 'kepala_sekolah') || {
    position_key: 'kepala_sekolah',
    position_label: 'Kepala Sekolah',
    name: null,
  };
  const waliKelas = organization.find((o) => o.position_key === 'wali_kelas') || {
    position_key: 'wali_kelas',
    position_label: 'Wali Kelas',
    name: null,
  };
  const pengurus = organization.filter(
    (o) => o.position_key !== 'kepala_sekolah' && o.position_key !== 'wali_kelas'
  );

  return (
    <div className="page-fade relative space-y-12">
      <img
        src="/assets/images/sticker-star.svg"
        alt=""
        aria-hidden="true"
        className="sticker-float pointer-events-none absolute -top-4 left-6 hidden h-11 w-11 sm:block"
      />
      <img
        src="/assets/images/sticker-bolt.svg"
        alt=""
        aria-hidden="true"
        className="sticker-float pointer-events-none absolute top-16 right-4 hidden h-11 w-11 sm:block"
      />

      {/* 1. JUDUL BESAR + MASKOT + APA ITU PIKETIN */}
      <section className="grid items-center gap-8 rounded-3xl border-3 border-main-deep bg-main-light p-6 shadow-[8px_8px_0_0_#B8FF1F] sm:p-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <MaskReveal className="text-4xl font-extrabold leading-tight text-paper sm:text-5xl">
            Tentang Piketin
          </MaskReveal>

          {data?.class_setting && (
            <span className="inline-block -rotate-1 rounded-full border-2 border-main-deep bg-loud px-4 py-1 text-xs font-extrabold text-ink">
              {data.class_setting.class_name} &middot; Tahun Ajaran {data.class_setting.school_year}
            </span>
          )}

          <div className="card-neo-pink -rotate-1 bg-second p-5 text-ink">
            <p className="mb-1 font-display text-lg font-extrabold uppercase tracking-wide">
              Apa itu Piketin?
            </p>
            <p className="text-sm font-medium leading-relaxed">
              Piketin membantu siswa melihat jadwal dan riwayat piket kelas dengan cepat dan seru, supaya setiap anggota kelas tahu giliran serta tanggung jawabnya menjaga kebersihan.
            </p>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <div className="rounded-3xl border-3 border-main-deep bg-main p-5 shadow-[6px_6px_0_0_#FF5CA8]">
            <img
              src="/assets/images/mascot.svg"
              alt="Maskot Piketin"
              className="h-52 w-auto sm:h-60"
            />
          </div>
        </div>
      </section>

      <ErrorMessage message={error} />

      {loading ? (
        <Skeleton rows={4} />
      ) : (
        <div className="space-y-12">
          {/* 2. POHON STRUKTUR ORGANISASI */}
          <section className="space-y-6">
            <MaskReveal underline align="center" className="text-3xl font-extrabold text-paper">
              Struktur Organisasi
            </MaskReveal>

            <div className="flex flex-col items-center">
              {/* Tingkat 1: Kepala Sekolah */}
              <div className="w-full max-w-xs">
                <OrgCard item={kepalaSekolah} highlight />
              </div>

              {/* Garis turun ke Wali Kelas */}
              <div className="h-8 w-1 bg-loud" aria-hidden="true" />

              {/* Tingkat 2: Wali Kelas */}
              <div className="w-full max-w-xs">
                <OrgCard item={waliKelas} index={0} />
              </div>

              {/* Garis turun bercabang ke 6 pengurus */}
              <div className="h-8 w-1 bg-loud" aria-hidden="true" />

              {/* Cabang horizontal desktop (6 kolom) & tablet (3 kolom) */}
              <div className="hidden h-1 bg-loud lg:block lg:w-[83.33%]" aria-hidden="true" />
              <div className="hidden h-1 bg-loud sm:block sm:w-[66.66%] lg:hidden" aria-hidden="true" />

              {/* Tingkat 3: 6 Pengurus sejajar desktop, 3x2 tablet, bertumpuk + garis kiri di HP */}
              <div className="w-full border-l-4 border-loud pl-5 space-y-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:space-y-0 sm:border-l-0 sm:pl-0 lg:grid-cols-6">
                {pengurus.map((item, idx) => (
                  <div key={item.position_key} className="relative flex flex-col items-stretch">
                    {/* Garis cabang sisi kiri di HP */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-5 top-1/2 h-1 w-5 -translate-y-1/2 bg-loud sm:hidden"
                    />
                    {/* Garis vertikal turun di tablet & desktop */}
                    <span
                      aria-hidden="true"
                      className="mx-auto hidden h-5 w-1 bg-loud sm:block"
                    />
                    <OrgCard item={item} index={idx + 1} className="flex-1" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 3. ATURAN PIKET KELAS (PALING BAWAH, 1 KOLOM, RATA KIRI) */}
          <section className="space-y-5 text-left">
            <MaskReveal underline align="left" className="text-3xl font-extrabold text-paper">
              Aturan Piket Kelas
            </MaskReveal>

            {rules.length === 0 ? (
              <div className="card-neo bg-main-light p-6 text-sm text-paper/75">
                Belum ada aturan yang ditambahkan.
              </div>
            ) : (
              <div className="space-y-3">
                {rules.map((rule, idx) => (
                  <motion.div
                    key={rule.id}
                    initial={reduced ? false : { opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ type: 'spring', stiffness: 250, damping: 20, delay: idx * 0.04 }}
                    className="card-neo card-hover flex items-center gap-4 bg-main-light p-4 text-left text-paper"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-main-deep bg-loud font-display text-lg font-extrabold text-ink">
                      {idx + 1}
                    </span>
                    <p className="text-sm font-medium leading-relaxed">{rule.text}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
