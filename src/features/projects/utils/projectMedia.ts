/** The item chosen to stand for the project */
export const getThumbnail = <T extends { isThumbnail: boolean }>(media: T[]) =>
  media.find((item) => item.isThumbnail) ?? media[0]

/** Makes one item the Thumbnail, and no other. */
export function chooseThumbnail<T extends { isThumbnail: boolean }>(
  media: T[],
  index: number
) {
  return media.map((item, i) => ({ ...item, isThumbnail: i === index }))
}

/** There is always a thumbnail, so the first item added becomes it. */
export function addMedia<T extends { isThumbnail: boolean }>(
  media: T[],
  added: T[]
) {
  const next = [...media, ...added]
  return next.some((item) => item.isThumbnail) ? next : chooseThumbnail(next, 0)
}

/** Removing the thumbnail passes it on to the next item, or else the last. */
export function removeMedia<T extends { isThumbnail: boolean }>(
  media: T[],
  index: number
) {
  const next = media.filter((_, i) => i !== index)
  return media[index].isThumbnail
    ? chooseThumbnail(next, Math.min(index, next.length - 1))
    : next
}
