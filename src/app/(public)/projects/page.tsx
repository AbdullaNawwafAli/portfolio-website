import ProjectCards from "@/features/projects/components/ProjectCards"
import { createProjectsQueryOptions } from "@/features/projects/api"
import { getQueryClient } from "@/lib/query/getQueryClient"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import type { Metadata } from "next"

/**
 * Content is edited in the admin pages, so it is never frozen at build time.
 */
export const dynamic = "force-dynamic"

export const metadata: Metadata = { title: "Projects" }

/** The page that lists every Project. */
const ProjectsPage = async () => {
  const queryClient = getQueryClient()

  await queryClient.prefetchQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <PageHeaderTypography>My Projects</PageHeaderTypography>
        <ProjectCards />
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default ProjectsPage
