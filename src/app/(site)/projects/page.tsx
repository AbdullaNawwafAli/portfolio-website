import { isAdmin } from "@/features/auth/isAdmin"
import { projectsQuery } from "@/features/projects/data/api"
import ProjectList from "@/features/projects/components/list/ProjectList"
import { getQueryClient } from "@/lib/query/getQueryClient"
import { Button } from "@/ui/shadcn/button"
import PageHeaderTypography from "@/ui/page/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/page/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Projects" }

/**
 * The page that lists every Project, where the Admin also adds them and chooses
 * which are featured.
 */
const ProjectsPage = async () => {
  const queryClient = getQueryClient()
  const [admin] = await Promise.all([
    isAdmin(),
    queryClient.prefetchQuery(projectsQuery),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <div className="projects-header">
          <PageHeaderTypography>My Projects</PageHeaderTypography>
          {admin && (
            <Button asChild>
              <Link href="/projects/new">New Project</Link>
            </Button>
          )}
        </div>
        <ProjectList isAdmin={admin} />
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default ProjectsPage
