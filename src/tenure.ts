export const careerStart = { year: 2025, month: 6 }
export const internEnd = { year: 2025, month: 9 }
export const aseStart = { year: 2025, month: 10 }

export function monthsSince(start: { year: number; month: number }, now = new Date()) {
  const months = (now.getFullYear() - start.year) * 12 + (now.getMonth() + 1 - start.month)
  return Math.max(0, months)
}

export function formatDuration(months: number) {
  const years = Math.floor(months / 12)
  const rest = months % 12
  const yearLabel = years === 1 ? '1 year' : `${years} years`
  const monthLabel = rest === 1 ? '1 month' : `${rest} months`
  if (years === 0) return monthLabel
  if (rest === 0) return yearLabel
  return `${yearLabel} ${monthLabel}`
}

export function careerTenure(now = new Date()) {
  const totalMonths = monthsSince(careerStart, now)
  const aseMonths = monthsSince(aseStart, now)
  return {
    totalMonths,
    totalLabel: formatDuration(totalMonths),
    aseMonths,
    aseLabel: formatDuration(aseMonths),
    internLabel: '4 months',
  }
}
