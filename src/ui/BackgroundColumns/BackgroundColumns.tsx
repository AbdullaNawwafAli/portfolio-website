import { CSSProperties } from "react"
import "./BackgroundColumns.css"

/* Not used at the moment. To bring the columns back, render
   <BackgroundColumns /> just before <Toaster /> in src/app/layout.tsx. */
const BackgroundColumns = () => {
  return (
    <div className="background-columns" aria-hidden="true">
      {[...Array(10).keys()].map((key) => (
        <div
          className="column"
          style={{ "--column-index": key } as CSSProperties}
          key={key}
        ></div>
      ))}
    </div>
  )
}

export default BackgroundColumns
