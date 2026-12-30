import type { ComponentProps } from "react"

/**
 * A right-pointing chevron in the style of Cinzel Decorative: heavy at the
 * point, thinning towards tips that curl like the font's swashes.
 */
const ChevronOrnamentIcon = (props: ComponentProps<"svg">) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    <path
      fill="currentColor"
      d="M8 3.2C10.8 7 14.2 10 18.4 12C14.2 14 10.8 17 8 20.8L6.4 19.4C8.4 16.6 11 14 13.8 12C11 10 8.4 7.4 6.4 4.6Z"
    />
    <path
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M7.3 4C6.4 2.2 4 2.3 3.8 4.2C3.7 5.4 5 5.8 5.5 4.9M7.3 20C6.4 21.8 4 21.7 3.8 19.8C3.7 18.6 5 18.2 5.5 19.1"
    />
  </svg>
)

export default ChevronOrnamentIcon
