// Daty jako 'YYYY-MM-DD' w czasie polskim; wspólne dla klienta i serwera.
export const warsawToday = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date())

export const addDays = (date: string, n: number) =>
  new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10)

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5)

// 0.2 -> "0,2 s"
export const fmtSec = (s: number) => `${s.toLocaleString('pl')} s`
