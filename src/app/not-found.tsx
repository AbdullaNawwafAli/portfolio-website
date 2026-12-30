import { Button } from "@/ui/shadcn/button"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import Link from "next/link"

/** Shown for an address that doesn't exist. */
const NotFoundPage = () => {
  return (
    <PageLayoutWrapper className="items-start">
      <PageHeaderTypography>Page not found</PageHeaderTypography>
      <p className="text-lg">This page doesn&apos;t exist or was removed.</p>
      <Button asChild>
        <Link href="/">Go to the home page</Link>
      </Button>
    </PageLayoutWrapper>
  )
}

export default NotFoundPage
