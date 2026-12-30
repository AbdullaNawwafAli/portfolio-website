import {
  bioQuery,
  createBioApi,
  getBioApi,
  updateBioApi,
} from "@/features/hero/api"
import { mergeBioField, type BioField } from "@/features/hero/bioFields"
import { uploadFile } from "@/lib/cloudinary"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { toast } from "sonner"
import { draftToBio, uploadOnce, type HeroDraft } from "./heroDraft"

/**
 * Saves one field of the Bio. Saves run one at a time, so that two quick edits
 * can't undo each other, and a refetch already under way is cancelled, since it
 * could bring the old value back.
 */
export function useUpdateBioField() {
  const queryClient = useQueryClient()

  return useMutation({
    scope: { id: "bio" },
    mutationFn: async ({
      field,
      value,
    }: {
      field: BioField
      value: string
    }) => {
      const latestBio = await getBioApi()
      if (!latestBio) throw new Error("There is no bio to update")
      const update = mergeBioField(latestBio, field, value)
      await updateBioApi(update)
      return { ...latestBio, ...update.updatedData }
    },
    onSuccess: async (bio) => {
      const { queryKey } = bioQuery
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, bio)
      toast("Bio updated successfully")
    },
    onError: () => {
      toast.error("Failed to update bio. Please try again.")
    },
  })
}

/**
 * Creates the Bio from a finished draft. Caching the new Bio swaps the set up
 * for the normal editable hero.
 */
export function usePublishHero() {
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
