import {
  bioQuery,
  createBioApi,
  getBioApi,
  updateBioApi,
} from "@/features/hero/data/api"
import {
  mergeBioField,
  type BioField,
  type BioFileField,
} from "@/features/hero/data/bioFields"
import type { BioData } from "@/features/hero/data/schemas"
import { uploadFile } from "@/lib/cloudinary"
import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { useState } from "react"
import { toast } from "sonner"
import { draftToBio, uploadOnce, type HeroDraft } from "./heroDraft"

/** Saves one field on top of the latest Bio, and returns the result. */
async function saveBioField(field: BioField | BioFileField, value: string) {
  const latestBio = await getBioApi()
  if (!latestBio) throw new Error("There is no bio to update")
  const update = mergeBioField(latestBio, field, value)
  await updateBioApi(update)
  return { ...latestBio, ...update.updatedData }
}

/**
 * Shows a saved Bio. A refetch already under way is cancelled, since it could
 * bring the old values back.
 */
async function cacheBio(queryClient: QueryClient, bio: BioData) {
  const { queryKey } = bioQuery
  await queryClient.cancelQueries({ queryKey })
  queryClient.setQueryData(queryKey, bio)
}

/**
 * Saves one field of the Bio. Saves run one at a time, so that two quick edits
 * can't undo each other.
 */
export function useUpdateBioField() {
  const queryClient = useQueryClient()

  return useMutation({
    scope: { id: "bio" },
    mutationFn: ({ field, value }: { field: BioField; value: string }) =>
      saveBioField(field, value),
    onSuccess: async (bio) => {
      await cacheBio(queryClient, bio)
      toast("Bio updated successfully")
    },
    onError: () => {
      toast.error("Failed to update bio. Please try again.")
    },
  })
}

/**
 * Replaces the photo or resume of the Bio. The new file gets its own id, and so
 * its own address, because browsers keep showing what they stored for the old
 * one. Trying again after a failed save doesn't upload the file twice.
 */
export function useReplaceBioFile(field: BioFileField, name: string) {
  const queryClient = useQueryClient()
  const [upload] = useState(() => uploadOnce((file) => uploadFile(file)))

  return useMutation({
    scope: { id: "bio" },
    mutationFn: async (file: File) => saveBioField(field, await upload(file)),
    onSuccess: async (bio) => {
      await cacheBio(queryClient, bio)
      toast(`${name} changed successfully`)
    },
    onError: () => {
      toast.error(`Failed to change ${name.toLowerCase()}. Please try again.`)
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
      await cacheBio(queryClient, bio)
      toast("Hero published successfully")
    },
    onError: () => {
      toast.error("Failed to publish hero. Please try again.")
    },
  })
}
