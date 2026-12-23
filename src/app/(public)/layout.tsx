import Navbar from "@/features/Shell/components/Navbar"
import Footer from "@/features/Shell/components/Footer"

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
