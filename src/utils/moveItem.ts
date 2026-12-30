/** Returns a copy of the list with one item moved to another place. */
export function moveItem<T>(items: T[], from: number, to: number) {
  const next = [...items]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}
