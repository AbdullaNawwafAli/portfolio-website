import Navbar from "@/features/Shell/components/Navbar"
import Footer from "@/features/Shell/components/Footer"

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
