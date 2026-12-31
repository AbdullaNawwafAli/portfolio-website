/** Returns a copy of the list with one item moved to another place. */
export function moveItem<T>(items: T[], from: number, to: number) {
  const next = [...items]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

/** Cloudinary ids that were stored before an edit but are no longer used. */
export function getRemovedFiles<T extends { cloudinaryId: string }>(
  before: T[],
  after: { cloudinaryId: string }[]
) {
  const kept = new Set(after.map((file) => file.cloudinaryId))
  return before.filter((file) => !kept.has(file.cloudinaryId))
}
