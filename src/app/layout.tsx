import type { Metadata } from "next"
import { CSSProperties } from "react"
import "./globals.css"
import { cinzel, raleway } from "@/lib/fonts"
import QueryProvider from "@/features/TanStackQuery/components/QueryProvider"
import ThemeProvider from "@/features/Theme/components/ThemeProvider"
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
      className={`${cinzel.variable} ${raleway.variable}`}
    >
      <body suppressHydrationWarning>
        <ThemeProvider>
          <QueryProvider>
            {/* Background columns */}
            <div className="background-columns" aria-hidden="true">
              {[...Array(10).keys()].map((key) => (
                <div
                  className="column"
                  style={{ "--column-index": key } as CSSProperties}
                  key={key}
                ></div>
              ))}
            </div>

            {/*Content */}
            <Toaster />
            <div className="content">{children}</div>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
