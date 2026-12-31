import { isAdmin } from "@/features/auth/isAdmin"
import Footer from "@/features/shell/components/Footer"
import Navbar from "@/features/shell/components/nav/Navbar"

/**
 * Content is edited on the site itself, so no page is frozen at build time.
 */
export const dynamic = "force-dynamic"

/**
 * The frame around every page: the header, the menu, which has a logout button
 * for the Admin, and the footer.
 */
export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <Navbar isAdmin={await isAdmin()}>
      {children}
      <Footer />
    </Navbar>
  )
}
