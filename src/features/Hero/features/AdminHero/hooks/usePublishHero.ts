import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"
import { createBioApi } from "@/features/Hero/services/bio"
import { uploadFileToCloudinaryApi } from "@/services/cloudinary"
import { convertToBase64 } from "@/utils/fileUtils"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { toast } from "sonner"
import { draftToBio, uploadOnce, type HeroDraft } from "../utils/heroDraft"

const uploadFile = async (file: File): Promise<string> => {
  const { publicId } = await uploadFileToCloudinaryApi(
    await convertToBase64(file)
  )
  return publicId
}

/** Creates the Bio from a finished draft */
export default function usePublishHero() {
  const queryClient = useQueryClient()
  const [upload] = useState(() => uploadOnce(uploadFile))

  return useMutation({
    mutationFn: async (draft: HeroDraft) => {
      const bio = await draftToBio(draft, upload)
      const [{ id }] = await createBioApi(bio)
      return { id, ...bio }
    },
    onSuccess: async (bio) => {
      const { queryKey } = createBioQueryOptions()
      await queryClient.cancelQueries({ queryKey })
      // Swaps the set up for the normal editable hero
      queryClient.setQueryData(queryKey, bio)
      toast("Hero published successfully")
    },
    onError: () => {
      toast.error("Failed to publish hero. Please try again.")
    },
  })
}
