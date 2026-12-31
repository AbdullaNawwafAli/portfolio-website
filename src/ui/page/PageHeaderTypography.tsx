import { cn } from "@/utils/shadcn"
import React from "react"

interface PageHeaderTypographyProps {
  children: React.ReactNode
  className?: string
}

/** The main heading of a page. */
const PageHeaderTypography = ({
  children,
  className,
}: PageHeaderTypographyProps) => {
  return (
    <h1
      className={cn(
        "font-heading text-2xl leading-tight font-bold text-brand wrap-anywhere md:text-4xl",
        className
      )}
    >
      {children}
    </h1>
  )
}

export default PageHeaderTypography
