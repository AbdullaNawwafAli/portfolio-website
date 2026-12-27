import NavMenu from "@/features/Shell/components/NavMenu"
import StarChart from "@/features/Shell/components/StarChart"
import Link from "next/link"
import { ReactNode } from "react"

interface NavBarProps {
  children: ReactNode
  admin?: boolean
}

const Navbar = ({ children, admin = false }: NavBarProps) => (
  <>
    <header className="navbar-container site-header">
      <div className="site-header-sky" aria-hidden="true">
        <StarChart />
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
