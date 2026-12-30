import Navbar from "@/features/shell/Navbar"
import Footer from "@/features/shell/Footer"

/**
 * The frame around every page for Visitors: the header, the menu and the
 * footer.
 */
export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <Navbar>
      {children}
      <Footer />
    </Navbar>
  )
}
