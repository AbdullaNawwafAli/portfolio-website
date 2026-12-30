import Navbar from "@/features/shell/Navbar"
import Footer from "@/features/shell/Footer"

/**
 * The frame around every admin page: the header, the menu with a logout button
 * and the footer.
 */
export default function SecureLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <Navbar admin>
      {children}
      <Footer />
    </Navbar>
  )
}
