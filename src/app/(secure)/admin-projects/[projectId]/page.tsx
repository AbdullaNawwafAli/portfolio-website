import ProjectActions from "@/features/projects/view/ProjectActions"
import ProjectHeading from "@/features/projects/view/ProjectHeading"
import ProjectInfo from "@/features/projects/view/ProjectInfo"
import ProjectMediaViewer from "@/features/projects/view/ProjectMediaViewer"
import ProjectPager from "@/features/projects/view/ProjectPager"
import {
  createProjectByIdQueryOption,
  createProjectsQueryOptions,
} from "@/features/projects/api"
import { getQueryClient } from "@/lib/query/getQueryClient"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { notFound } from "next/navigation"

interface AdminViewProjectPageProps {
  params: Promise<{ projectId: string }>
}

/**
 * The page of one Project for the Admin, with buttons to edit and delete it.
 * The links to the other Projects are left out if the list can't be loaded.
 */
const AdminViewProjectPage = async ({ params }: AdminViewProjectPageProps) => {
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
