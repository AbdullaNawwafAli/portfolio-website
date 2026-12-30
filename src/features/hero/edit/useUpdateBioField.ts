import { bioQuery, getBioApi, updateBioApi } from "@/features/hero/api"
import { mergeBioField, type BioField } from "@/features/hero/bioFields"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

/**
 * Saves one field of the Bio. Saves run one at a time, so that two quick edits
 * can't undo each other, and a refetch already under way is cancelled, since it
 * could bring the old value back.
 */
export default function useUpdateBioField() {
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
