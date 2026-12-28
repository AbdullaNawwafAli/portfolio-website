import ProjectHeading from "@/features/Projects/features/ProjectView/components/ProjectHeading"
import ProjectInfo from "@/features/Projects/features/ProjectView/components/ProjectInfo"
import ProjectMediaViewer from "@/features/Projects/features/ProjectView/components/ProjectMediaViewer"
import ProjectPager from "@/features/Projects/features/ProjectView/components/ProjectPager"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import createProjectsQueryOptions from "@/features/Projects/hooks/createProjectsQueryOptions"
import { getQueryClient } from "@/features/TanStackQuery/lib/getQueryClient"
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

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { projectId } = await params
  const project = await getQueryClient().fetchQuery(
    createProjectByIdQueryOption({ projectId })
  )

  return { title: project?.name, description: project?.description }
}

const ProjectPage = async ({ params }: ProjectPageProps) => {
  const { projectId } = await params
  const queryClient = getQueryClient()

  const project = await queryClient.fetchQuery(
    createProjectByIdQueryOption({ projectId }, { staleTime: 1000 * 60 * 5 })
  )
  if (!project) notFound()

  // For the links to the other projects, which are left out if this fails
  await queryClient.prefetchQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <ProjectHeading
          project={project}
          backLink={
            <Button
              asChild
              variant="branch"
              className="branch-link-reverse w-fit px-0 text-base font-semibold has-[>svg]:px-0"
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
