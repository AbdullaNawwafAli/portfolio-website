import { cn } from "@/utils/shadcn"
import type { ComponentProps, CSSProperties } from "react"

const leaves = [0, 1, 2, 3, 4, 5]

/** One side of the book, to the right of the spine */
const Side = ({ className, ...props }: ComponentProps<"svg">) => (
  <svg
    viewBox="0 0 16 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("book-icon-side", className)}
    {...props}
  />
)

/** The right-hand page, with the three lines of a menu icon */
const Page = (props: ComponentProps<"svg">) => (
  <Side {...props}>
    <path
      className="book-icon-paper"
      d="M0 5.5C3 3.2 8 2.6 14.5 3.5V19.5C8 18.6 3 19.2 0 21.5Z"
    />
    <path d="M3.2 8.4Q7 6.8 11.5 7.2M3.2 12.2Q7 10.6 11.5 11M3.2 16Q7 14.4 11.5 14.8" />
  </Side>
)

/** A closed book with the three lines of a menu icon on its cover. When an ancestor has
    data-state="open", the cover opens and the leaves riffle after it, and they all turn
    back when it closes. See .book-icon in Shell.css */
const BookMenuIcon = ({ className, ...props }: ComponentProps<"span">) => (
  <span className={cn("book-icon", className)} aria-hidden="true" {...props}>
    <Page className="book-icon-page" />
    {leaves.map((leaf) => (
      <Page
        key={leaf}
        className="book-icon-page book-icon-leaf"
        style={{ "--leaf": leaf } as CSSProperties}
      />
    ))}
    <Side className="book-icon-cover">
      <path
        className="book-icon-paper"
        d="M.75 4.25A2.25 2.25 0 0 1 3 2H15.25V22H3A2.25 2.25 0 0 1 .75 19.75Z"
      />
      <path d="M.75 19.75A2.25 2.25 0 0 1 3 17.5H15.25M4.75 6H11.5M4.75 9.5H11.5M4.75 13H11.5" />
    </Side>
  </span>
)

export default BookMenuIcon
