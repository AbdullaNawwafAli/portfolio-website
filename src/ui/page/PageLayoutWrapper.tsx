import { cn } from "@/utils/shadcn"

interface PageLayoutWrapperProps {
  children: React.ReactNode
  className?: string
}

/** The main area of a page, with the usual spacing. */
const PageLayoutWrapper = ({
  children,
  className = "",
}: PageLayoutWrapperProps) => {
  return (
    <main
      className={cn(
        "flex flex-col gap-6 flex-1 h-full pt-4 pb-10 md:pt-6 md:pb-16 w-full",
        className
      )}
    >
      {children}
    </main>
  )
}

export default PageLayoutWrapper
