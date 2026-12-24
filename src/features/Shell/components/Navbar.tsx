import BookMenu from "@/features/Shell/components/BookMenu"
import Link from "next/link"
import { ReactNode } from "react"

interface NavBarProps {
  children: ReactNode
  admin?: boolean
}

const Navbar = ({ children, admin = false }: NavBarProps) => (
  <>
    <header className="navbar-container">
      <Link
        href={admin ? "/admin-home" : "/"}
        className="navbar-logo"
        aria-label="De me omnia by Ryfaem, home"
      >
        <span className="navbar-logo-image" />
      </Link>

      <div className="navbar-menu">
        <BookMenu admin={admin} />
      </div>
    </header>

    {children}
  </>
)

export default Navbar
