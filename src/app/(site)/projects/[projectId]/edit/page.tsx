import { requireAdminPage } from "@/features/auth/isAdmin"
import ProjectForm from "@/features/projects/components/form/ProjectForm"
import { projectQuery } from "@/features/projects/data/api"
import { getQueryClient } from "@/lib/query/getQueryClient"
import PageLayoutWrapper from "@/ui/page/PageLayoutWrapper"
import { notFound } from "next/navigation"

interface EditProjectPageProps {
  params: Promise<{ projectId: string }>
}

/** The page where the Admin edits a Project. */
const EditProjectPage = async ({ params }: EditProjectPageProps) => {
  await requireAdminPage()
  const { projectId } = await params

  const project = await getQueryClient().fetchQuery(projectQuery(projectId))
  if (!project) notFound()

  return (
    <PageLayoutWrapper>
      <ProjectForm data={project} />
    </PageLayoutWrapper>
  )
}

export default EditProjectPage
