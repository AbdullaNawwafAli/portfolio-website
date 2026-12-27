import createProjectsQueryOptions from "@/features/Projects/hooks/createProjectsQueryOptions"
import { updateFeaturedApi } from "@/features/Projects/services/projects"
import { withFeatured } from "@/features/Projects/utils/featuredProjects"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

const mutationKey = ["save-featured"]

/** Features exactly the given projects, in that order, showing it right away */
export default function useSaveFeatured() {
  const queryClient = useQueryClient()
  const { queryKey } = createProjectsQueryOptions()

  return useMutation({
    mutationKey,
    // Saves one at a time, so that the last click wins
    scope: { id: "save-featured" },
    mutationFn: (ids: string[]) => updateFeaturedApi({ ids }),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(
        queryKey,
        (projects) => projects && withFeatured(projects, ids)
      )
    },
    onError: () => {
      toast.error("Failed to save featured projects. Please try again.")
    },
    onSettled: () => {
      // An earlier save would bring back the order from before the later ones
      if (queryClient.isMutating({ mutationKey }) > 1) return
      return Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: ["project"] }),
      ])
    },
  })
}
