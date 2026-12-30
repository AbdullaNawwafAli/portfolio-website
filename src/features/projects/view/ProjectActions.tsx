"use client"
import { deleteProjectApi } from "@/features/projects/api"
import ConfirmDeleteButton from "@/ui/ConfirmDeleteButton"
import { Button } from "@/ui/shadcn/button"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { SquarePen } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface ProjectActionsProps {
  projectId: string
  projectName: string
}

/** The Admin's buttons on a Project: edit, delete and go back. */
const ProjectActions = ({ projectId, projectName }: ProjectActionsProps) => {
  const router = useRouter()
  const queryClient = useQueryClient()

  const { mutate: deleteProject, isPending } = useMutation({
    mutationFn: () => deleteProjectApi({ id: projectId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["projects"] })
      toast("Project deleted")
      router.push("/admin-projects")
    },
    onError: () => {
      toast.error("Failed to delete project. Please try again.")
    },
  })

  return (
    <div className="flex gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`/admin-projects/${projectId}/edit`}>
          <SquarePen /> Edit
        </Link>
      </Button>
      <ConfirmDeleteButton
        name={projectName}
        description="The project and its images and videos will be deleted. You can't undo this."
        onConfirm={deleteProject}
        disabled={isPending}
      />
      <Button asChild variant="outline" size="sm">
        <Link href="/admin-projects">Back</Link>
      </Button>
    </div>
  )
}

export default ProjectActions
