import Navbar from "@/features/shell/Navbar"
import Footer from "@/features/shell/Footer"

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
