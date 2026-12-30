import ProjectForm from "@/features/projects/form/ProjectForm"
import { createProjectByIdQueryOption } from "@/features/projects/api"
import { getQueryClient } from "@/lib/query/getQueryClient"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { notFound } from "next/navigation"

interface EditProjectPageProps {
  params: Promise<{ projectId: string }>
}

/** The page for editing a Project. */
const EditProjectPage = async ({ params }: EditProjectPageProps) => {
  const { projectId } = await params

  const project = await getQueryClient().fetchQuery(
    createProjectByIdQueryOption({ projectId })
  )
  if (!project) notFound()

  return (
    <PageLayoutWrapper>
      <ProjectForm data={project} />
    </PageLayoutWrapper>
  )
}

export default EditProjectPage
