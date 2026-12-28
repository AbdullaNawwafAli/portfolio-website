import ProjectActions from "@/features/Projects/features/ProjectView/components/ProjectActions"
import ProjectHeading from "@/features/Projects/features/ProjectView/components/ProjectHeading"
import ProjectInfo from "@/features/Projects/features/ProjectView/components/ProjectInfo"
import ProjectMediaViewer from "@/features/Projects/features/ProjectView/components/ProjectMediaViewer"
import ProjectPager from "@/features/Projects/features/ProjectView/components/ProjectPager"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import createProjectsQueryOptions from "@/features/Projects/hooks/createProjectsQueryOptions"
import { getQueryClient } from "@/features/TanStackQuery/lib/getQueryClient"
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

  // For the links to the other projects, which are left out if this fails
  await queryClient.prefetchQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <ProjectHeading
          project={project}
          actions={
            <ProjectActions projectId={projectId} projectName={project.name} />
          }
        />
        <div className="project-view">
          <ProjectMediaViewer projectId={projectId} />
          <ProjectInfo projectId={projectId} />
        </div>
        <ProjectPager projectId={projectId} basePath="/admin-projects" />
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default AdminViewProjectPage
