import NavMenu from "./NavMenu"
import Stars from "./Stars"
import Link from "next/link"
import { ReactNode } from "react"

interface NavBarProps {
  children: ReactNode
  admin?: boolean
}

/** The header with the logo and the menu, above the page. */
const Navbar = ({ children, admin = false }: NavBarProps) => (
  <>
    <header className="navbar-container site-header">
      <div className="site-header-sky" aria-hidden="true">
        <Stars />
      </div>

      <Link
        href={admin ? "/admin-home" : "/"}
        className="navbar-logo"
        aria-label="De me omnia by Ryfaem, home"
      >
        <span className="navbar-logo-image" />
      </Link>

      <div className="navbar-menu">
        <NavMenu admin={admin} />
      </div>
    </header>

    {children}
  </>
)

export default Navbar
