export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isToday(dateString: string): boolean {
  return dateString === getLocalDateString()
}

export function daysBetween(from: string, to: string): number {
  const fromDate = new Date(from)
  const toDate = new Date(to)
  const diffMs = toDate.getTime() - fromDate.getTime()
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
}
