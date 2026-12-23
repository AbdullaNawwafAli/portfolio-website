"use client"
import GithubLogoutButton from "@/features/AdminLogin/components/GithubLogoutButton"
import ThemeToggle from "@/features/Theme/components/ThemeToggle"
import { Button } from "@/ui/shadcn/button"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ReactNode } from "react"

interface NavBarProps {
  children: ReactNode
  admin?: boolean
}

const navBarButtons = [
  { label: "Home", route: "/", adminRoute: "/admin-home" },
  { label: "Projects", route: "/projects", adminRoute: "/admin-projects" },
]

const Navbar = ({ children, admin = false }: NavBarProps) => {
  const pathname = usePathname()

  return (
    <>
      <header className="navbar-container">
        <Link
          href={admin ? "/admin-home" : "/"}
          className="navbar-logo"
          aria-label="De me omnia by Ryfaem, home"
        >
          <span className="navbar-logo-image" />
        </Link>

        <nav className="navbar-links">
          {navBarButtons.map((button) => {
            const href = admin ? button.adminRoute : button.route
            return (
              <Button
                variant={"ghost"}
                className="navbar-link"
                key={button.label}
                asChild
              >
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                >
                  {button.label}
                </Link>
              </Button>
            )
          })}
          {admin && <GithubLogoutButton />}
          <ThemeToggle />
        </nav>
      </header>

      {children}
    </>
  )
}

export default Navbar
