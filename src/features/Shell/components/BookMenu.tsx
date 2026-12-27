"use client"
import GithubLogoutButton from "@/features/AdminLogin/components/GithubLogoutButton"
import BookMenuIcon from "@/ui/icons/BookMenuIcon"
import { Button } from "@/ui/shadcn/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/ui/shadcn/dialog"
import { XIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef, useState, type CSSProperties } from "react"

interface BookMenuProps {
  admin?: boolean
}

const chapters = [
  { numeral: "I", label: "Home", route: "/", adminRoute: "/admin-home" },
  {
    numeral: "II",
    label: "Projects",
    route: "/projects",
    adminRoute: "/admin-projects",
  },
]

const Crescent = () => (
  <svg viewBox="0 0 24 24" className="book-crescent" aria-hidden="true">
    <path d="M3.5 5.5a11 11 0 1 0 17 0a9.2 9.2 0 1 1 -17 0Z" />
  </svg>
)

/** The sheets below an open page, from the lowest up. See .book-sheet in Shell.css */
const Sheets = ({ count }: { count: number }) =>
  Array.from({ length: count }, (_, index) => (
    <span
      key={index}
      className="book-sheet"
      style={{ "--sheet": index / (count - 1) } as CSSProperties}
      aria-hidden="true"
    />
  ))

/** The site's menu: a book icon that opens a book at its contents page */
const BookMenu = ({ admin = false }: BookMenuProps) => {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const firstChapterRef = useRef<HTMLAnchorElement>(null)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="book-trigger"
          aria-label="Open menu"
        >
          <BookMenuIcon />
        </Button>
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="book-dialog block border-0 bg-transparent p-0 shadow-none sm:max-w-md md:max-w-[min(56rem,calc(100%-2rem))]"
        onOpenAutoFocus={(event) => {
          // Radix passes over links, and would start on the close button
          event.preventDefault()
          firstChapterRef.current?.focus()
        }}
      >
        <div className="book">
          {/* Turned over to show the cover until the book opens. Phones have no room for
              it, so there it turns off the side of the screen. */}
          <div className="book-half book-half-left" aria-hidden="true">
            <div className="book-board" />
            <div className="book-contents">
              <div className="book-pages">
                <Sheets count={6} />
                <div className="book-page" />
              </div>
            </div>
            <div className="book-cover">
              <span className="navbar-logo-image" />
              <Crescent />
            </div>
            <div className="book-thickness">
              <span className="book-thickness-side" />
              <span className="book-thickness-bottom" />
            </div>
          </div>

          <div className="book-half book-half-right">
            {/* The back cover and the pages' edges, which give the closed book its depth */}
            <div className="book-block" aria-hidden="true">
              <div className="book-spine" />
              <div className="book-board" />
              <div className="book-edges">
                <span className="book-edge-side" />
                <span className="book-edge-bottom" />
              </div>
              <div className="book-thickness">
                <span className="book-thickness-side" />
                <span className="book-thickness-bottom" />
              </div>
            </div>

            <div className="book-contents">
              <div className="book-pages">
                <Sheets count={6} />
                <div className="book-page">
                  <span
                    className="navbar-logo-image book-phone-logo"
                    aria-hidden="true"
                  />
                  <DialogHeader>
                    <DialogTitle className="book-title">Contents</DialogTitle>
                  </DialogHeader>

                  <nav aria-label="Main">
                    <ol className="book-chapters">
                      {chapters.map((chapter, index) => {
                        const href = admin ? chapter.adminRoute : chapter.route
                        return (
                          <li key={chapter.label}>
                            <Button
                              variant="ghost"
                              className="book-chapter"
                              asChild
                            >
                              <Link
                                ref={index === 0 ? firstChapterRef : undefined}
                                href={href}
                                aria-current={
                                  pathname === href ? "page" : undefined
                                }
                                onClick={() => setOpen(false)}
                              >
                                <span
                                  className="book-numeral"
                                  aria-hidden="true"
                                >
                                  {chapter.numeral}.
                                </span>
                                {chapter.label}
                              </Link>
                            </Button>
                          </li>
                        )
                      })}
                    </ol>
                  </nav>

                  {admin && (
                    <DialogFooter className="mt-auto pt-6 sm:justify-start">
                      <GithubLogoutButton />
                    </DialogFooter>
                  )}

                  {/* Last, so that the chapters come first with the Tab key */}
                  <DialogClose asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-3 right-3"
                      aria-label="Close menu"
                    >
                      <XIcon />
                    </Button>
                  </DialogClose>
                </div>
              </div>
            </div>
          </div>

          {/* Follows the cover over, and becomes the left page */}
          <div className="book-leaf" aria-hidden="true">
            <div className="book-leaf-side book-leaf-front">
              <div className="book-page book-title-page">
                <span className="navbar-logo-image" />
                <Crescent />
              </div>
            </div>
            <div className="book-leaf-side book-leaf-back">
              <div className="book-page" />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default BookMenu
