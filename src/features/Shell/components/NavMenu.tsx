"use client"
import GithubLogoutButton from "@/features/AdminLogin/components/GithubLogoutButton"
import { Button } from "@/ui/shadcn/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/ui/shadcn/sheet"
import { MenuIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef, useState } from "react"

interface NavMenuProps {
  admin?: boolean
}

const pages = [
  { numeral: "I", label: "Home", route: "/", adminRoute: "/admin-home" },
  {
    numeral: "II",
    label: "Projects",
    route: "/projects",
    adminRoute: "/admin-projects",
  },
]

/** The site's menu: a panel around the header, revealed from the top of the screen */
const NavMenu = ({ admin = false }: NavMenuProps) => {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const firstPageRef = useRef<HTMLAnchorElement>(null)

  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="menu-toggle"
          aria-label="Open menu"
        >
          <MenuIcon className="menu-icon" />
        </Button>
      </SheetTrigger>

      <SheetContent
        side="top"
        showCloseButton={false}
        aria-describedby={undefined}
        className="menu-panel"
        onOpenAutoFocus={(event) => {
          // Radix passes over links, and would start on the close button
          event.preventDefault()
          firstPageRef.current?.focus()
        }}
      >
        <SheetHeader className="navbar-container p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          {/* Right on top of the page's logo, so that it looks like the same one */}
          <Link
            href={admin ? "/admin-home" : "/"}
            className="navbar-logo"
            aria-label="De me omnia by Ryfaem, home"
            onClick={close}
          >
            <span className="navbar-logo-image" />
          </Link>

          {/* The same icon as the trigger's and right on top of it, so that the two look
              like one button. The CSS turns it into an X. */}
          <div className="navbar-menu">
            <SheetClose asChild>
              <Button
                variant="ghost"
                size="icon"
                className="menu-toggle"
                aria-label="Close menu"
              >
                <MenuIcon className="menu-icon" />
              </Button>
            </SheetClose>
          </div>
        </SheetHeader>

        <nav aria-label="Main">
          <ol className="flex flex-col gap-1">
            {pages.map((page, index) => {
              const href = admin ? page.adminRoute : page.route
              return (
                <li key={page.label}>
                  <Button variant="ghost" className="menu-link" asChild>
                    <Link
                      ref={index === 0 ? firstPageRef : undefined}
                      href={href}
                      aria-current={pathname === href ? "page" : undefined}
                      onClick={close}
                    >
                      <span className="inline-block w-6" aria-hidden="true">
                        {page.numeral}.
                      </span>
                      {page.label}
                    </Link>
                  </Button>
                </li>
              )
            })}
          </ol>
        </nav>

        {admin && (
          <SheetFooter className="border-t px-0 pt-4 pb-0">
            <GithubLogoutButton />
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

export default NavMenu
