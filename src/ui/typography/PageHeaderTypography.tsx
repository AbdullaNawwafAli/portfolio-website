import React from "react"

interface PageHeaderTypographyProps {
  children: React.ReactNode
}
const PageHeaderTypography = ({ children }: PageHeaderTypographyProps) => {
  return (
    <h1 className="font-heading text-4xl leading-none font-bold text-primary wrap-anywhere md:text-6xl">
      {children}
    </h1>
  )
}

export default PageHeaderTypography
