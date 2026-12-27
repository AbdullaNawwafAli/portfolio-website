import ProjectInfo from "@/features/Projects/features/ProjectView/components/ProjectInfo"
import ProjectMediaViewer from "@/features/Projects/features/ProjectView/components/ProjectMediaViewer"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import { getQueryClient } from "@/features/TanStackQuery/lib/getQueryClient"
import { Button } from "@/ui/shadcn/button"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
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

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper>
        <div className="projects-header">
          <PageHeaderTypography>{project.name}</PageHeaderTypography>
          <Button
            asChild
            variant="branch"
            className="branch-link-reverse px-0 text-base font-semibold has-[>svg]:px-0"
          >
            <Link href="/projects">
              <ArrowLeft /> All projects
            </Link>
          </Button>
        </div>
        <div className="project-view">
          <ProjectMediaViewer projectId={projectId} />
          <ProjectInfo projectId={projectId} />
        </div>
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default ProjectPage
