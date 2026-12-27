import React from "react"

interface PageHeaderTypographyProps {
  children: React.ReactNode
}
const PageHeaderTypography = ({ children }: PageHeaderTypographyProps) => {
  return (
    <h1 className="font-heading text-2xl leading-tight font-bold text-brand wrap-anywhere md:text-4xl">
      {children}
    </h1>
  )
}

export default PageHeaderTypography
