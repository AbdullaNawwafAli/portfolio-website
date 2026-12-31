import type {
  ProjectData,
  ProjectTagDto,
  ProjectMediaDto,
} from "@/features/projects/data/schemas"
import { fromUtcDate } from "@/utils/dateUtils"
import type { ProjectMediaFormItem } from "./media/ProjectMediaField"
import { uploadFile } from "@/lib/cloudinary"
import { useRef } from "react"

/** What the form starts with: the Project to edit, or nothing for a new one. */
export const toFormValues = (data?: ProjectData) => ({
  name: data?.name ?? "",
  description: data?.description ?? "",
  startDate: data ? fromUtcDate(data.startDate) : undefined,
  finishDate: data?.finishDate ? fromUtcDate(data.finishDate) : undefined,
  liveUrl: data?.liveUrl ?? "",
  sourceUrl: data?.sourceUrl ?? "",
  featured: !!data?.featuredPosition,
  media: (data?.media ?? []).map((item): ProjectMediaFormItem => ({
    key: item.id,
    file: undefined,
    cloudinaryId: item.cloudinaryId,
    type: item.type,
    description: item.description ?? "",
    alt: item.alt,
    isThumbnail: item.isThumbnail,
  })),
  tags: (data?.tags ?? []).map(({ text, skillId }): ProjectTagDto => ({
    text,
    skillId,
  })),
})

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
