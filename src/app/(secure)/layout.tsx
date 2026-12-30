import Navbar from "@/features/shell/Navbar"
import Footer from "@/features/shell/Footer"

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
