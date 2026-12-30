import type { ProjectData, ProjectTagDto } from "@/features/projects/types"
import { fromUtcDate } from "@/utils/dateUtils"
import type { ProjectMediaFormItem } from "./ProjectMediaField"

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
