import { fromUtcDate, toUtcDate } from "@/utils/dateUtils"

export interface EntryDateValues {
  startDate: Date | undefined
  finishDate: Date | undefined
  isOngoing: boolean
}

/** What the form's dates start with */
export const toFormDates = (entry?: {
  startDate: Date
  finishDate: Date | null
}): EntryDateValues => ({
  startDate: entry ? fromUtcDate(entry.startDate) : undefined,
  finishDate: entry?.finishDate ? fromUtcDate(entry.finishDate) : undefined,
  isOngoing: !!entry && !entry.finishDate,
})

/** What to save. The start date has been checked by then. */
export const fromFormDates = ({
  startDate,
  finishDate,
  isOngoing,
}: EntryDateValues) => ({
  startDate: toUtcDate(startDate as Date),
  finishDate: finishDate && !isOngoing ? toUtcDate(finishDate) : null,
})
