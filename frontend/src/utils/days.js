export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

const WIB_DAY_MAP = {
  Mon: 'Senin',
  Tue: 'Selasa',
  Wed: 'Rabu',
  Thu: 'Kamis',
  Fri: 'Jumat',
};

export function getWibNowInfo() {
  const now = new Date();
  const dateFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const weekdayFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
  });

  const dateStr = dateFormatter.format(now);
  const shortDay = weekdayFormatter.format(now);

  return {
    dateStr,
    yearMonth: dateStr.slice(0, 7),
    dayName: WIB_DAY_MAP[shortDay] || null,
    isWeekend: shortDay === 'Sat' || shortDay === 'Sun',
    shortDay,
  };
}

export function getTodayDayName() {
  return getWibNowInfo().dayName;
}

export function getDefaultAdminHistoryDate() {
  const info = getWibNowInfo();
  if (!info.isWeekend) return info.dateStr;

  const [y, m, d] = info.dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  const offset = info.shortDay === 'Sat' ? 1 : 2;
  utcDate.setUTCDate(utcDate.getUTCDate() - offset);
  return utcDate.toISOString().slice(0, 10);
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || '?';
}
