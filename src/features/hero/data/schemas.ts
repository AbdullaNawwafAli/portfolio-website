import { findLocation } from "@/lib/locations/locations"
import z from "zod"
import { cloudinaryIdSchema } from "@/schemas/apiSchemas"

/**
 * The text and links of a Bio. The location has to be on the list, which its
 * time zone comes from. The positions and the text before them are optional:
 * without any positions, Visitors see neither.
 */
export const editHeroFormSchema = z.object({
  greeting: z
    .string()
    .min(1, "Greeting is required.")
    .max(60, "Greeting must be at most 60 characters."),
  name: z
    .string()
    .min(5, "Name must be at least 5 characters.")
    .max(32, "Name must be at most 32 characters."),
  roleIntro: z
    .string()
    .min(1, "Text before role is required.")
    .max(60, "Text before role must be at most 60 characters."),
  nameSubtext: z
    .string()
    .min(5, "Name subtext must be at least 5 characters.")
    .max(32, "Name subtext must be at most 32 characters."),
  basedIn: z
    .string()
    .min(1, "Text before city is required.")
    .max(60, "Text before city must be at most 60 characters."),
  location: z
    .string()
    .refine((label) => !!findLocation(label), "Choose a city from the list."),
  openTo: z
    .string()
    .max(60, "Text before positions must be at most 60 characters."),
  positions: z.string().max(100, "Positions must be at most 100 characters."),
  heroDescription: z
    .string()
    .min(20, "Hero description must be at least 20 characters."),
  email: z.email(),
  instagramUrl: z
    .string()
    .min(1, "Instagram URL must be at least 1 character."),
  linkedInUrl: z.string().min(1, "LinkedIn URL must be at least 1 character."),
  githubUrl: z.string().min(1, "GitHub URL must be at least 1 character."),
})

/** The files of a Bio, before they are uploaded */
export const heroFileSchemas = {
  heroPhoto: z.instanceof(File, { message: "Hero photo is required" }),
  resumePdf: z.instanceof(File, { message: "Resume PDF is required" }),
}

/** Everything a Bio needs before it can be created */
export const createHeroSchema = editHeroFormSchema.extend(heroFileSchemas)

/** The files of a Bio, once they are uploaded */
const bioFileIdsSchema = z.object({
  bioPictureCloudinaryId: cloudinaryIdSchema,
  resumePdfCloudinaryId: cloudinaryIdSchema,
})

export const createBioApiSchema = z.object({
  createBioData: editHeroFormSchema.extend(bioFileIdsSchema.shape),
})

/** A file that is left out stays as it is */
export const updateBioApiSchema = z.object({
  id: z.uuid(),
  updatedData: editHeroFormSchema.extend(bioFileIdsSchema.partial().shape),
})

/** The text and links of a Bio */
export type updatedBioDataDto = z.output<typeof editHeroFormSchema>
export type updateBioDataDto = z.output<typeof updateBioApiSchema>
export type createBioDataDto = z.output<
  typeof createBioApiSchema
>["createBioData"]

export interface BioData extends createBioDataDto {
  id: string
}
