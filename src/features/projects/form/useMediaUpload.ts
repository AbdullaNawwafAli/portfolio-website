import type { ProjectMediaDto } from "@/features/projects/types"
import { uploadFile } from "@/lib/cloudinary"
import { useRef } from "react"
import type { ProjectMediaFormItem } from "./ProjectMediaField"

/**
 * Returns a function that uploads a media item, if it is new, and turns it into
 * what the API saves. It remembers finished uploads, so that trying again after
 * a failed save doesn't upload them twice.
 */
export function useMediaUpload() {
  const uploadedIds = useRef(new Map<string, string>())

  return async (item: ProjectMediaFormItem): Promise<ProjectMediaDto> => {
    let cloudinaryId = item.cloudinaryId ?? uploadedIds.current.get(item.key)
    if (!cloudinaryId) {
      cloudinaryId = await uploadFile(
        item.file as File,
        item.type === "vid" ? "video" : "image"
      )
      uploadedIds.current.set(item.key, cloudinaryId)
    }
    return {
      cloudinaryId,
      type: item.type,
      description: item.description,
      alt: item.alt,
      isThumbnail: item.isThumbnail,
    }
  }
}
