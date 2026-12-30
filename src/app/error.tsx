"use client"
import { Button } from "@/ui/shadcn/button"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"

/** Shown in place of a page that failed to load. */
const ErrorPage = () => {
  return (
    <PageLayoutWrapper className="items-start">
      <PageHeaderTypography>Something went wrong</PageHeaderTypography>
      <p className="text-lg">The page could not be loaded.</p>
      <Button onClick={() => window.location.reload()}>Reload the page</Button>
    </PageLayoutWrapper>
  )
}

export default ErrorPage
