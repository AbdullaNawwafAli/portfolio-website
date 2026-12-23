import ProjectCards from "@/features/Projects/components/ProjectCards"
import createProjectsQueryOptions from "@/features/Projects/hooks/createProjectsQueryOptions"
import { getQueryClient } from "@/features/TanStackQuery/lib/getQueryClient"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import type { Metadata } from "next"

// Content is edited in the admin pages, so never freeze it at build time
export const dynamic = "force-dynamic"

export const metadata: Metadata = { title: "Projects" }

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
