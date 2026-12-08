import { Calendar } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { MaskReveal } from '../../components/common/AnimatedTitle';
import MonthFilter from '../../components/common/MonthFilter';
import Pagination from '../../components/common/Pagination';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import Skeleton from '../../components/feedback/Skeleton';
import Badge from '../../components/ui/Badge';
import { api } from '../../services/api';

function getCurrentYearMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export default function History() {
  const [logs, setLogs] = useState([]);
  const [month, setMonth] = useState(getCurrentYearMonth);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reduced = useReducedMotion();

  useEffect(() => {
    let active = true;

    api.getPublicHistory({ month, page })
      .then((res) => {
        if (active) {
          setLogs(Array.isArray(res?.data) ? res.data : []);
          setMeta(res?.meta ?? { current_page: 1, last_page: 1, total: 0 });
          setError('');
        }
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
  }, [month, page]);

  const handleMonthChange = (value) => {
    setLoading(true);
    setMonth(value);
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setLoading(true);
    setPage(nextPage);
  };

  return (
    <div className="page-fade relative space-y-7">
      <img
        src="/assets/images/sticker-bolt.svg"
        alt=""
        aria-hidden="true"
        className="sticker-float pointer-events-none absolute -top-4 right-4 hidden h-11 w-11 sm:block"
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <MaskReveal className="text-4xl font-extrabold text-paper">
            Riwayat Piket
          </MaskReveal>
          <p className="mt-1 text-sm text-paper/80">
            Catatan pelaksanaan piket siswa dari tanggal terbaru.
          </p>
        </div>

        <MonthFilter value={month} onChange={handleMonthChange} />
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Skeleton rows={4} />
      ) : logs.length === 0 ? (
        <div className="card-neo bg-main-light p-8 text-center text-sm font-semibold text-paper/80">
          Belum ada catatan riwayat piket untuk periode ini.
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {logs.map((log, idx) => (
              <motion.div
                key={log.id}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: Math.min(idx * 0.03, 0.25) }}
                className={`card-hover flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between ${
                  idx % 2 === 0 ? 'card-neo bg-main-light text-paper' : 'card-neo-pink bg-main-light text-paper'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-main-deep bg-second px-2.5 py-0.5 text-xs font-extrabold text-ink">
                      <Calendar className="h-3.5 w-3.5" />
                      {log.duty_date}
                    </span>
                    <h3 className="text-lg font-extrabold text-paper">{log.student_name}</h3>
                  </div>
                  <p className="text-sm font-medium text-paper/85">{log.task}</p>
                  {log.note && (
                    <p className="text-xs font-medium text-loud">Catatan: {log.note}</p>
                  )}
                </div>

                <div className="shrink-0">
                  <Badge status={log.status} showIcon />
                </div>
              </motion.div>
            ))}
          </div>

          <Pagination
            currentPage={meta.current_page}
            lastPage={meta.last_page}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
