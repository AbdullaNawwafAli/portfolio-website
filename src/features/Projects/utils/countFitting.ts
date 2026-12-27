interface FittingOptions {
  /** The space there is for the items */
  available: number
  gap: number
  /** What the "+2" takes up when some items are left out */
  indicatorWidth: number
}

/** How many items fit on one line, and at least one, which can be cut short */
export function countFitting(
  widths: number[],
  { available, gap, indicatorWidth }: FittingOptions
) {
  let used = 0
  let count = 0
  for (const [index, width] of widths.entries()) {
    used += width + (index > 0 ? gap : 0)
    const isLast = index === widths.length - 1
    // Every width is rounded a little by the browser
    if (used + (isLast ? 0 : gap + indicatorWidth) <= available + 0.5) {
      count = index + 1
    }
  }
  return Math.max(count, 1)
}
