import ProjectHeading from "@/features/projects/view/ProjectHeading"
import ProjectInfo from "@/features/projects/view/ProjectInfo"
import ProjectMediaViewer from "@/features/projects/view/ProjectMediaViewer"
import ProjectPager from "@/features/projects/view/ProjectPager"
import {
  createProjectByIdQueryOption,
  createProjectsQueryOptions,
} from "@/features/projects/api"
import { getQueryClient } from "@/lib/query/getQueryClient"
import { Button } from "@/ui/shadcn/button"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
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
  const project = await getQueryClient().fetchQuery(
    createProjectByIdQueryOption({ projectId })
  )

  return { title: project?.name, description: project?.description }
}

/**
 * The page of one Project. The links to the other Projects are left out if the
 * list can't be loaded.
 */
const ProjectPage = async ({ params }: ProjectPageProps) => {
  const { projectId } = await params
  const queryClient = getQueryClient()

  const project = await queryClient.fetchQuery(
    createProjectByIdQueryOption({ projectId }, { staleTime: 1000 * 60 * 5 })
  )
  if (!project) notFound()

  await queryClient.prefetchQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <ProjectHeading
          project={project}
          actions={
            <Button
              asChild
              variant="branch"
              className="branch-link-reverse px-0 text-base font-semibold has-[>svg]:px-0"
            >
              <Link href="/projects">
                <ArrowLeft /> All projects
              </Link>
            </Button>
          }
        />
        <div className="project-view">
          <ProjectMediaViewer projectId={projectId} />
          <ProjectInfo projectId={projectId} />
        </div>
        <ProjectPager projectId={projectId} basePath="/projects" />
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default ProjectPage
