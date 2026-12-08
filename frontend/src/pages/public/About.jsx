import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { MaskReveal } from '../../components/common/AnimatedTitle';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Skeleton from '../../components/feedback/Skeleton';
import { api } from '../../services/api';

const AVATAR_COLORS = [
  'bg-loud text-ink',
  'bg-second text-ink',
  'bg-main text-loud',
];

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || '?';
}

export default function About() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reduced = useReducedMotion();

  useEffect(() => {
    let active = true;
    api.getPublicAbout()
      .then((res) => {
        if (active) setData(res?.data ?? null);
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

  const rules = data?.rules ?? [];
  const contacts = data?.contacts ?? [];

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

      {/* JUDUL BESAR + MASKOT + KARTU STIKER APA ITU PIKETIN */}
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

      {/* CARA KERJA 3 LANGKAH ANGKA RAKSASA */}
      <section className="space-y-5">
        <MaskReveal className="text-3xl font-extrabold text-paper">
          Cara Kerja
        </MaskReveal>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            { num: '01', title: 'Lihat Jadwal', desc: 'Buka menu Jadwal untuk melihat tugas harian kelas.', style: 'bg-loud text-ink card-neo-pink' },
            { num: '02', title: 'Cek Giliran', desc: 'Pastikan kamu hadir sesuai jam piket yang tertera.', style: 'bg-main-light text-paper card-neo' },
            { num: '03', title: 'Dicatat Admin', desc: 'Pengurus kelas mencatat status piket di halaman Riwayat.', style: 'bg-second text-ink card-neo' },
          ].map((step, idx) => (
            <motion.div
              key={step.num}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 250, damping: 18, delay: idx * 0.06 }}
              className={`card-hover p-6 ${step.style}`}
            >
              <span className="font-display text-6xl font-extrabold leading-none">
                {step.num}
              </span>
              <h3 className="mt-3 text-xl font-extrabold">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed opacity-90">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <ErrorMessage message={error} />

      {loading ? (
        <Skeleton rows={3} />
      ) : (
        <div className="grid gap-8 lg:grid-cols-2">
          {/* ATURAN PIKET SEBAGAI KARTU BERNOMOR */}
          <section className="space-y-4">
            <MaskReveal className="text-3xl font-extrabold text-paper">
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
                    className="card-neo card-hover flex items-center gap-4 bg-main-light p-4 text-paper"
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

          {/* KONTAK PENGURUS SEBAGAI KARTU PROFIL AVATAR INISIAL */}
          <section className="space-y-4">
            <MaskReveal className="text-3xl font-extrabold text-paper">
              Pengurus Kelas
            </MaskReveal>

            {contacts.length === 0 ? (
              <div className="card-neo-pink bg-main-light p-6 text-sm text-paper/75">
                Belum ada kontak pengurus.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {contacts.map((contact, idx) => (
                  <motion.div
                    key={contact.id}
                    initial={reduced ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ type: 'spring', stiffness: 250, damping: 18, delay: idx * 0.05 }}
                    className="card-neo-pink card-hover flex items-center gap-3.5 bg-main-light p-4 text-paper"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-main-deep font-display text-lg font-extrabold ${AVATAR_COLORS[idx % AVATAR_COLORS.length]}`}
                    >
                      {getInitials(contact.text)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-paper">{contact.text}</p>
                      <span className="mt-1 inline-block rounded-full border border-main-deep bg-second px-2.5 py-0.5 text-xs font-extrabold text-ink">
                        {contact.role}
                      </span>
                    </div>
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
