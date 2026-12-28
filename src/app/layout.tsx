import type { Metadata } from "next"
import "./globals.css"
import { alegreya, alegreyaSC, cinzel } from "@/lib/fonts"
import QueryProvider from "@/features/TanStackQuery/components/QueryProvider"
import PageLoader from "@/features/Shell/components/PageLoader"
import Stars from "@/features/Shell/components/Stars"
import { Toaster } from "@/ui/shadcn/sonner"

export const metadata: Metadata = {
  title: {
    default: "Nawwaf's Portfolio Website",
    template: "%s | Nawwaf's Portfolio Website",
  },
  description: "My portfolio website showcasing me",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${cinzel.variable} ${alegreya.variable} ${alegreyaSC.variable}`}
    >
      <body suppressHydrationWarning>
        <QueryProvider>
          {/*Content */}
          <Toaster />
          <Stars />
          <div className="content">{children}</div>
          <PageLoader />
        </QueryProvider>
      </body>
    </html>
  )
}
