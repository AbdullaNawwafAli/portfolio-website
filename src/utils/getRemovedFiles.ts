/** Cloudinary ids that were stored before an edit but are no longer used. */
export function getRemovedFiles<T extends { cloudinaryId: string }>(
  before: T[],
  after: { cloudinaryId: string }[]
) {
  const kept = new Set(after.map((file) => file.cloudinaryId))
  return before.filter((file) => !kept.has(file.cloudinaryId))
}
