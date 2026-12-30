import { format } from "date-fns"

/**
 * Entries store calendar dates, not moments in time. They are saved as UTC
 * midnight so that every visitor sees the same day in any timezone.
 */
export function toUtcDate(localDate: Date) {
  return new Date(
    Date.UTC(localDate.getFullYear(), localDate.getMonth(), localDate.getDate())
  )
}

/** Turns a stored date back into a local one, for date pickers and formatting. */
export function fromUtcDate(storedDate: Date | string) {
  const date = new Date(storedDate)
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

/** Writes a stored date as text, such as "01 Jan 2026". */
export function formatDate(storedDate: Date | string, pattern = "dd MMM yyyy") {
  return format(fromUtcDate(storedDate), pattern)
}

/** An entry without a finish date is ongoing. */
export function formatDateRange(
  startDate: Date | string,
  finishDate?: Date | string | null,
  pattern = "MMM yyyy"
) {
  const finish = finishDate ? formatDate(finishDate, pattern) : "present"
  return `${formatDate(startDate, pattern)} – ${finish}`
}
