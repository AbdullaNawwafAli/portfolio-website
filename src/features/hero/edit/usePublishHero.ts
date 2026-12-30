import { bioQuery, createBioApi } from "@/features/hero/api"
import { uploadFile } from "@/lib/cloudinary"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { toast } from "sonner"
import { draftToBio, uploadOnce, type HeroDraft } from "./heroDraft"

/**
 * Creates the Bio from a finished draft. Caching the new Bio swaps the set up
 * for the normal editable hero.
 */
export default function usePublishHero() {
  const queryClient = useQueryClient()
  const [upload] = useState(() => uploadOnce((file) => uploadFile(file)))

  return useMutation({
    mutationFn: async (draft: HeroDraft) => {
      const bio = await draftToBio(draft, upload)
      const [{ id }] = await createBioApi(bio)
      return { id, ...bio }
    },
    onSuccess: async (bio) => {
      const { queryKey } = bioQuery
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, bio)
      toast("Hero published successfully")
    },
    onError: () => {
      toast.error("Failed to publish hero. Please try again.")
    },
  })
}
