import { requireAdminPage } from "@/features/auth/isAdmin"
import ProjectForm from "@/features/projects/components/form/ProjectForm"
import PageLayoutWrapper from "@/ui/page/PageLayoutWrapper"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "New project" }

/** The page where the Admin creates a Project. */
const NewProjectPage = async () => {
  await requireAdminPage()

  return (
    <PageLayoutWrapper>
      <ProjectForm />
    </PageLayoutWrapper>
  )
}

export default NewProjectPage
