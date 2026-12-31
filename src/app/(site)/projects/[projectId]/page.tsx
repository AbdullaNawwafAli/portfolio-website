import { isAdmin } from "@/features/auth/isAdmin"
import ProjectActions from "@/features/projects/components/view/ProjectActions"
import ProjectHeading from "@/features/projects/components/view/ProjectHeading"
import ProjectInfo from "@/features/projects/components/view/ProjectInfo"
import ProjectMediaViewer from "@/features/projects/components/view/media/ProjectMediaViewer"
import ProjectPager from "@/features/projects/components/view/ProjectPager"
import { projectQuery, projectsQuery } from "@/features/projects/data/api"
import { getQueryClient } from "@/lib/query/getQueryClient"
import { Button } from "@/ui/shadcn/button"
import PageLayoutWrapper from "@/ui/page/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

interface ProjectPageProps {
  params: Promise<{ projectId: string }>
}

/** Gives the browser tab the name and description of the Project. */
export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { projectId } = await params
  const project = await getQueryClient().fetchQuery(projectQuery(projectId))

  return { title: project?.name, description: project?.description }
}

/**
 * The page of one Project, with buttons to edit and delete it for the Admin. The
 * links to the other Projects are left out if the list can't be loaded.
 */
const ProjectPage = async ({ params }: ProjectPageProps) => {
  const { projectId } = await params
  const queryClient = getQueryClient()

  const project = await queryClient.fetchQuery(projectQuery(projectId))
  if (!project) notFound()

  const [admin] = await Promise.all([
    isAdmin(),
    queryClient.prefetchQuery(projectsQuery),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <ProjectHeading
          project={project}
          actions={
            admin ? (
              <ProjectActions
                projectId={projectId}
                projectName={project.name}
              />
            ) : (
              <Button
                asChild
                variant="branch"
                size="flush"
                className="branch-link-reverse"
              >
                <Link href="/projects">
                  <ArrowLeft /> All projects
                </Link>
              </Button>
            )
          }
        />
        <div className="project-view">
          <ProjectMediaViewer projectId={projectId} />
          <ProjectInfo projectId={projectId} />
        </div>
        <ProjectPager projectId={projectId} />
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default ProjectPage
