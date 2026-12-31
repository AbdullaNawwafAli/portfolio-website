import NavMenu from "./NavMenu"
import Stars from "@/features/shell/components/Stars"
import Link from "next/link"
import { ReactNode } from "react"

interface NavBarProps {
  children: ReactNode
  /** Adds a logout button to the menu */
  isAdmin: boolean
}

/** The header with the logo and the menu, above the page. */
const Navbar = ({ children, isAdmin }: NavBarProps) => (
  <>
    <header className="navbar-container site-header">
      <div className="site-header-sky" aria-hidden="true">
        <Stars />
      </div>

      <Link
        href="/"
        className="navbar-logo"
        aria-label="De me omnia by Ryfaem, home"
      >
        <span className="navbar-logo-image" />
      </Link>

      <div className="navbar-menu">
        <NavMenu isAdmin={isAdmin} />
      </div>
    </header>

    {children}
  </>
)

export default Navbar
