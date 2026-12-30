import type { Update } from "@/schemas/apiSchemas"
import type z from "zod"
import type { createProjectApiSchema } from "./schemas"

export type ProjectMediaType = "img" | "vid"

export interface ProjectMediaData {
  id: string
  projectId: string
  cloudinaryId: string
  type: ProjectMediaType
  /** An optional caption */
  description: string | null
  alt: string
  order: number
  isThumbnail: boolean
}

export interface ProjectData {
  id: string
  name: string
  description: string
  startDate: Date
  finishDate: Date | null
  liveUrl: string | null
  sourceUrl: string | null
  /** From 1, or null when the project isn't featured */
  featuredPosition: number | null
  tags: ProjectTagData[]
  media: ProjectMediaData[]
}

export interface ProjectTagData {
  id: string
  text: string
  /** Set while the tag is linked to a skill */
  skillId: string | null
  skillLogoCloudinaryId: string | null
}

/** What is saved of a Project, with its Media in display order */
export type createProjectDataDto = z.output<typeof createProjectApiSchema>
export type updateProjectDataDto = Update<createProjectDataDto>
export type ProjectMediaDto = createProjectDataDto["media"][number]
export type ProjectTagDto = createProjectDataDto["tags"][number]
