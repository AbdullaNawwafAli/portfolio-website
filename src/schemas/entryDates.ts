import z from "zod"

interface EntryDates {
  startDate?: Date
  finishDate?: Date | null
  /** Left out where a missing finish date already means Ongoing */
  isOngoing?: boolean
}

/** The dates in a form, where they start out empty */
export const formDates = {
  startDate: z
    .union([z.date(), z.undefined()])
    .refine((v) => v !== undefined, { message: "Start date is required" }),
  finishDate: z.union([z.date(), z.undefined()]),
}

/**
 * Runs a check even while other fields are invalid, which Zod would skip, so
 * that every problem shows up on the first try.
 */
const always = () => true

/** Whether an entry has a finish date or is marked as Ongoing. */
export const hasFinishOrIsOngoing = (entry: EntryDates) =>
  entry.isOngoing || !!entry.finishDate

export const finishRequired = {
  path: ["finishDate"],
  message: "Finish date is required, unless this is ongoing",
  when: always,
}

/**
 * Whether the dates are in order. Missing dates are left to the other checks.
 */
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
