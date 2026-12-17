export type CalendarMode = 'gregorian' | 'ethiopian';

const ETHIOPIAN_MONTHS = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit',
  'Megabit', 'Miazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume',
];

export function formatClinicalDate(date: Date, mode: CalendarMode): string {
  if (mode === 'gregorian') {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  // Approximate Ethiopian calendar conversion for UI display
  const jd = Math.floor(date.getTime() / 86400000) + 2440588;
  const r = (jd - 1723856) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year = 4 * Math.floor((jd - 1723856) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
  const monthIdx = Math.floor(n / 30);
  const day = (n % 30) + 1;
  const monthName = ETHIOPIAN_MONTHS[monthIdx] ?? 'Pagume';

  return `${monthName} ${day}, ${year} E.C.`;
}
