import AdminProjects from "@/features/projects/admin/AdminProjects"
import { getQueryClient } from "@/lib/query/getQueryClient"
import { createProjectsQueryOptions } from "@/features/projects/api"
import { Button } from "@/ui/shadcn/button"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import Link from "next/link"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"

/**
 * Content is edited in the admin pages, so it is never frozen at build time.
 */
export const dynamic = "force-dynamic"

/**
 * The page where the Admin manages the Projects and which of them are featured.
 */
const AdminProjectsPage = async () => {
  const queryClient = getQueryClient()

  await queryClient.prefetchQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <div className="projects-header">
          <PageHeaderTypography>My Projects</PageHeaderTypography>

          <Button asChild>
            <Link href={"/admin-projects/new-project"}>New Project</Link>
          </Button>
        </div>
        <AdminProjects />
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default AdminProjectsPage
