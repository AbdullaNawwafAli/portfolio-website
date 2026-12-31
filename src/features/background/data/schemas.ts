import {
  apiDateSchema,
  apiOptionalDateSchema,
  cloudinaryIdSchema,
} from "@/schemas/apiSchemas"
import {
  finishesAfterStart,
  finishRequired,
  finishTooEarly,
  formDates,
  hasFinishOrIsOngoing,
} from "@/schemas/entryDates"
import z from "zod"

const workFields = {
  companyName: z.string().min(1, "Company name is required"),
  jobTitle: z.string().min(1, "Job title is required"),
}

const educationFields = {
  institute: z.string().min(1, "Institute is required"),
  study: z.string().min(1, "Study is required"),
}

/** In a form, the city and country are picked together, and an entry without a
    finish date has to be marked as ongoing */
const formPlaceAndDates = {
  location: z.string().min(1, "Location is required"),
  ...formDates,
  isOngoing: z.boolean(),
}

const apiPlaceAndDates = {
  city: z.string().min(1, "City is required"),
  country: z.string().min(1, "Country is required"),
  startDate: apiDateSchema,
  finishDate: apiOptionalDateSchema,
}

export const createWorkSchema = z
  .object({
    ...workFields,
    ...formPlaceAndDates,
    responsibilities: z.array(z.string()),
  })
  .refine(hasFinishOrIsOngoing, finishRequired)
  .refine(finishesAfterStart, finishTooEarly)

export const createEducationSchema = z
  .object({ ...educationFields, ...formPlaceAndDates })
  .refine(hasFinishOrIsOngoing, finishRequired)
  .refine(finishesAfterStart, finishTooEarly)

/**
 * The form, where a Skill either has a new logo to upload or one that is
 * already on Cloudinary.
 */
export const createSkillsSchema = z.object({
  skillGroupName: z.string().min(1, "Skill group name is required."),
  skills: z
    .array(
      z
        .object({
          key: z.string(),
          id: z.union([z.uuid(), z.undefined()]),
          skillName: z.string().min(1, "Skill name is required."),
          skillLogo: z.union([z.instanceof(File), z.undefined()]),
          skillLogoCloudinaryId: z.union([z.string(), z.undefined()]),
        })
        .refine((skill) => skill.skillLogo || skill.skillLogoCloudinaryId, {
          message: "Skill logo is required",
          path: ["skillLogo"],
        })
    )
    .min(1, "Add at least one skill."),
})

export const createWorkApiSchema = z.object({
  ...workFields,
  ...apiPlaceAndDates,
  responsibilities: z.array(z.string()).default([]),
})

export const createEducationApiSchema = z.object({
  ...educationFields,
  ...apiPlaceAndDates,
})

export const createSkillGroupApiSchema = z.object({
  skillGroupName: z.string().min(1).max(255),
  skills: z
    .array(
      z.object({
        id: z.uuid().optional(),
        skillName: z.string().min(1).max(255),
        skillLogoCloudinaryId: cloudinaryIdSchema,
      })
    )
    .min(1),
})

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
