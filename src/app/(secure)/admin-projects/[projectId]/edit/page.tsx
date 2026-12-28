import ProjectForm from "@/features/Projects/features/ProjectCreateForm/components/ProjectForm"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import { getQueryClient } from "@/features/TanStackQuery/lib/getQueryClient"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { notFound } from "next/navigation"

interface EditProjectPageProps {
  params: Promise<{ projectId: string }>
}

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
