interface EntryDates {
  startDate?: Date
  finishDate?: Date
  isOngoing: boolean
}

// Zod skips object checks while any field is invalid. These run regardless, so
// that every problem shows up on the first try.
const always = () => true

export const hasFinishOrIsOngoing = (entry: EntryDates) =>
  entry.isOngoing || !!entry.finishDate

export const finishRequired = {
  path: ["finishDate"],
  message: "Finish date is required, unless this is ongoing",
  when: always,
}

export const finishesAfterStart = ({
  startDate,
  finishDate,
  isOngoing,
}: EntryDates) =>
  isOngoing || !startDate || !finishDate || finishDate >= startDate

export const finishTooEarly = {
  path: ["finishDate"],
  message: "Finish date can't be before the start date",
  when: always,
}
