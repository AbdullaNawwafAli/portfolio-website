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

export interface ProjectMediaDto {
  cloudinaryId: string
  type: ProjectMediaType
  description: string | null
  alt: string
  isThumbnail: boolean
}

export interface ProjectTagDto {
  text: string
  skillId: string | null
}

export interface createProjectDataDto {
  name: string
  description: string
  startDate: Date
  finishDate: Date | null
  liveUrl: string | null
  sourceUrl: string | null
  featured: boolean
  /** In display order */
  media: ProjectMediaDto[]
  tags: ProjectTagDto[]
}

export interface updateProjectDataDto {
  id: string
  updatedData: createProjectDataDto
}

export interface deleteProjectDataDto {
  id: string
}

export interface updateFeaturedDataDto {
  /** Every featured project, in display order */
  ids: string[]
}
