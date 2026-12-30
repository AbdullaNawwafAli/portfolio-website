/** The items just before and after the one with this id */
export function getNeighbours<T extends { id: string }>(
  items: T[],
  id: string
): { previous?: T; next?: T } {
  const index = items.findIndex((item) => item.id === id)
  if (index < 0) return {}

  return { previous: items[index - 1], next: items[index + 1] }
}
