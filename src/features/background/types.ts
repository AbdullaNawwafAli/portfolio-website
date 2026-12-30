import type z from "zod"
import type {
  createEducationApiSchema,
  createSkillGroupApiSchema,
  createWorkApiSchema,
} from "./schemas"

export interface WorkData {
  id: string
  companyName: string
  jobTitle: string
  country: string
  city: string
  startDate: Date
  finishDate: Date | null
  responsibilities: string[]
}

export interface EducationData {
  id: string
  institute: string
  study: string
  /** Missing on entries made before they had one */
  city: string | null
  country: string
  startDate: Date
  finishDate: Date | null
}

export interface SkillGroupData {
  id: string
  skillGroupName: string
  skills: Skill[]
}

export interface Skill {
  id: string
  skillGroupId: string
  skillLogoCloudinaryId: string
  skillName: string
}

/** What is saved of a Work Entry, Education Entry or Skill Group */
export type WorkInput = z.output<typeof createWorkApiSchema>
export type EducationInput = z.output<typeof createEducationApiSchema>
export type SkillGroupInput = z.output<typeof createSkillGroupApiSchema>

/** A change that replaces the whole content of something */
export interface Update<TInput> {
  id: string
  updatedData: TInput
}
