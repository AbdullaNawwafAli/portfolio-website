import ProjectActions from "@/features/Projects/features/ProjectView/components/ProjectActions"
import ProjectInfo from "@/features/Projects/features/ProjectView/components/ProjectInfo"
import ProjectMediaViewer from "@/features/Projects/features/ProjectView/components/ProjectMediaViewer"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import { getQueryClient } from "@/features/TanStackQuery/lib/getQueryClient"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { notFound } from "next/navigation"

interface AdminViewProjectPageProps {
  params: Promise<{ projectId: string }>
}

const AdminViewProjectPage = async ({ params }: AdminViewProjectPageProps) => {
  const { projectId } = await params

  const queryClient = getQueryClient()

  const project = await queryClient.fetchQuery(
    createProjectByIdQueryOption({ projectId }, { staleTime: 1000 * 60 * 5 })
  )
  if (!project) notFound()

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <div className="projects-header">
          <PageHeaderTypography>{project.name}</PageHeaderTypography>
          <ProjectActions projectId={projectId} projectName={project.name} />
        </div>
        <div className="project-view">
          <ProjectMediaViewer projectId={projectId} />
          <ProjectInfo projectId={projectId} />
        </div>
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default AdminViewProjectPage
