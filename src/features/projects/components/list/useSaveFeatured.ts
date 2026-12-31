import { projectsQuery, updateFeaturedApi } from "@/features/projects/data/api"
import type { ProjectData } from "@/features/projects/data/schemas"
import { withFeatured } from "@/features/projects/utils/projectOrder"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useLayoutEffect, useRef, useState } from "react"
import { toast } from "sonner"

const mutationKey = ["save-featured"]
const { queryKey } = projectsQuery

export interface FeaturedChange {
  /** The projects to feature, in order */
  ids: string[]
  /** Read out by screen readers */
  announcement: string
  /** Gives focus back to the button that was used */
  restoreFocus: () => void
}

/**
 * Features exactly the given projects, in that order, showing it right away.
 *
 * - Saves run one at a time, so that the last click wins. Only the last one
 *   refetches, because an earlier one would bring back the order from before
 *   the later ones.
 * - The cards only move on a later render, so what gets focus is remembered
 *   until then.
 */
export default function useSaveFeatured(projects: ProjectData[] | undefined) {
  const queryClient = useQueryClient()
  const [announcement, setAnnouncement] = useState("")

  const restoreFocus = useRef<(() => void) | null>(null)
  useLayoutEffect(() => {
    restoreFocus.current?.()
    restoreFocus.current = null
  }, [projects])

  const { mutate } = useMutation({
    mutationKey,
    scope: { id: "save-featured" },
    mutationFn: (ids: string[]) => updateFeaturedApi({ ids }),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(
        queryKey,
        (current) => current && withFeatured(current, ids)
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

  return {
    announcement,
    saveFeatured: (change: FeaturedChange) => {
      restoreFocus.current = change.restoreFocus
      setAnnouncement(change.announcement)
      mutate(change.ids)
    },
  }
}
