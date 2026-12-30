import { useId, type ComponentProps } from "react"

/**
 * A crescent open at the top. The circle inside it is centred at 50, 41.75 with
 * a radius of 43.5; .intro-photo-frame in Hero.css places the photo there. The
 * gradient runs from the thick base up to the two tips, at y = 9. Set
 * --crescent-base and --crescent-tips to recolour it.
 */
const CrescentIcon = (props: ComponentProps<"svg">) => {
  const gradientId = useId()

  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="100"
          x2="0"
          y2="9"
        >
          <stop
            offset="0"
            style={{ stopColor: "var(--crescent-base, var(--navy))" }}
          />
          <stop
            offset="1"
            style={{ stopColor: "var(--crescent-tips, var(--cobalt))" }}
          />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradientId})`}
        d="M21.4 9A50 50 0 1 0 78.6 9A43.5 43.5 0 1 1 21.4 9Z"
      />
    </svg>
  )
}

export default CrescentIcon
