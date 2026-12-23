import { cn } from "@/utils/shadcn"

interface PageLayoutWrapperProps {
  children: React.ReactNode
  className?: string
}

const PageLayoutWrapper = ({
  children,
  className = "",
}: PageLayoutWrapperProps) => {
  return (
    <main
      className={cn(
        "flex flex-col gap-10 flex-1 h-full py-10 md:py-16 w-full",
        className
      )}
    >
      {children}
    </main>
  )
}

export default PageLayoutWrapper
