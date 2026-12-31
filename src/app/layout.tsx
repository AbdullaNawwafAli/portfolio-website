import type { Metadata } from "next"
import "./globals.css"
import { alegreya, alegreyaSC, cinzel } from "@/lib/fonts"
import QueryProvider from "@/lib/query/QueryProvider"
import PageLoader from "@/features/shell/components/loader/PageLoader"
import Stars from "@/features/shell/components/Stars"
import { Toaster } from "@/ui/shadcn/sonner"

export const metadata: Metadata = {
  title: {
    default: "Nawwaf's Portfolio Website",
    template: "%s | Nawwaf's Portfolio Website",
  },
  description: "My portfolio website showcasing me",
}

/**
 * The outermost frame of every page: fonts, data fetching, messages, the starry
 * background and the page loader.
 */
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
          <Toaster />
          <Stars />
          <div className="content">{children}</div>
          <PageLoader />
        </QueryProvider>
      </body>
    </html>
  )
}
