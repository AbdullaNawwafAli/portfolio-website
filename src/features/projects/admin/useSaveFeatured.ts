import {
  createProjectsQueryOptions,
  updateFeaturedApi,
} from "@/features/projects/api"
import { withFeatured } from "@/features/projects/utils/featuredProjects"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

const mutationKey = ["save-featured"]

/**
 * Features exactly the given projects, in that order, showing it right away.
 * Saves run one at a time, so that the last click wins. Only the last one
 * refetches, because an earlier one would bring back the order from before the
 * later ones.
 */
export default function useSaveFeatured() {
  const queryClient = useQueryClient()
  const { queryKey } = createProjectsQueryOptions()

  return useMutation({
    mutationKey,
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
      if (queryClient.isMutating({ mutationKey }) > 1) return
      return Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: ["project"] }),
      ])
    },
  })
}
