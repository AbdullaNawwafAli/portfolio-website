import ProjectInfo from "@/features/Projects/features/ProjectView/components/ProjectInfo"
import ProjectMediaViewer from "@/features/Projects/features/ProjectView/components/ProjectMediaViewer"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import { getQueryClient } from "@/features/TanStackQuery/lib/getQueryClient"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import type { Metadata } from "next"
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

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <PageHeaderTypography>{project.name}</PageHeaderTypography>
        <div className="project-view">
          <ProjectMediaViewer projectId={projectId} />
          <ProjectInfo projectId={projectId} />
        </div>
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default ProjectPage
