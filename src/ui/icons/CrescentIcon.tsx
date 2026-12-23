import { ComponentProps } from "react"

/* A crescent open at the top. The circle inside it is centred at 50, 41.75 with
   a radius of 43.5; .intro-photo-frame in Hero.css places the photo there. */
const CrescentIcon = (props: ComponentProps<"svg">) => {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M21.4 9A50 50 0 1 0 78.6 9A43.5 43.5 0 1 1 21.4 9Z" />
    </svg>
  )
}

export default CrescentIcon
