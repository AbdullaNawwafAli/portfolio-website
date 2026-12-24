import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"
import { getBioApi, updateBioApi } from "@/features/Hero/services/bio"
import { mergeBioField, type BioField } from "@/features/Hero/utils/bioFields"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

export default function useUpdateBioField() {
  const queryClient = useQueryClient()

  return useMutation({
    // Saves run one at a time, so two quick edits cannot undo each other
    scope: { id: "bio" },
    mutationFn: async ({
      field,
      value,
    }: {
      field: BioField
      value: string
    }) => {
      const latestBio = await getBioApi()
      const update = mergeBioField(latestBio, field, value)
      await updateBioApi(update)
      return { ...latestBio, ...update.updatedData }
    },
    onSuccess: async (bio) => {
      const { queryKey } = createBioQueryOptions()
      // A refetch already under way could bring the old value back
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, bio)
      toast("Bio updated successfully")
    },
    onError: () => {
      toast.error("Failed to update bio. Please try again.")
    },
  })
}
