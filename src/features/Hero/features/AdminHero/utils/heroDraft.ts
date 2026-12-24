import {
  DEFAULT_BASED_IN,
  DEFAULT_COUNTRY,
  DEFAULT_GREETING,
  DEFAULT_OPEN_TO,
  DEFAULT_ROLE_INTRO,
} from "@/features/Hero/constants/greeting"
import type {
  createBioDataDto,
  updatedBioDataDto,
} from "@/features/Hero/types/bioData"
import type { BioField } from "@/features/Hero/utils/bioFields"
import { createHeroSchema } from "../schemas/createHeroSchema"

/** A part of the hero that can be filled in */
export type HeroPart = BioField | "heroPhoto" | "resumePdf"

/** A Bio that has not been created yet, so its files are still local */
export interface HeroDraft {
  fields: updatedBioDataDto
  heroPhoto?: File
  resumePdf?: File
}

export const EMPTY_HERO_DRAFT: HeroDraft = {
  fields: {
    greeting: DEFAULT_GREETING,
    name: "",
    roleIntro: DEFAULT_ROLE_INTRO,
    nameSubtext: "",
    basedIn: DEFAULT_BASED_IN,
    country: DEFAULT_COUNTRY,
    openTo: DEFAULT_OPEN_TO,
    positions: "",
    heroDescription: "",
    email: "",
    instagramUrl: "",
    linkedInUrl: "",
    githubUrl: "",
  },
}

/** Every required part, in the order the hero shows them */
export const HERO_PARTS: readonly { part: HeroPart; label: string }[] = [
  { part: "greeting", label: "Greeting" },
  { part: "name", label: "Name" },
  { part: "roleIntro", label: "Text before role" },
  { part: "nameSubtext", label: "Role" },
  { part: "basedIn", label: "Text before country" },
  { part: "country", label: "Country" },
  { part: "githubUrl", label: "GitHub" },
  { part: "linkedInUrl", label: "LinkedIn" },
  { part: "instagramUrl", label: "Instagram" },
  { part: "heroPhoto", label: "Photo" },
  { part: "heroDescription", label: "Description" },
  { part: "email", label: "Email" },
  { part: "resumePdf", label: "Resume" },
]

/** The parts that still stop the draft from being published */
export function getMissingHeroParts({
  fields,
  heroPhoto,
  resumePdf,
}: HeroDraft) {
  const result = createHeroSchema.safeParse({ ...fields, heroPhoto, resumePdf })
  if (result.success) return []

  const invalid = new Set(result.error.issues.map((issue) => issue.path[0]))
  return HERO_PARTS.filter(({ part }) => invalid.has(part))
}

/** Uploads the draft's files and returns the Bio to create from it */
export async function draftToBio(
  { fields, heroPhoto, resumePdf }: HeroDraft,
  upload: (file: File) => Promise<string>
): Promise<createBioDataDto> {
  if (!heroPhoto || !resumePdf) {
    throw new Error("A photo and a resume are required")
  }

  const [bioPictureCloudinaryId, resumePdfCloudinaryId] = await Promise.all([
    upload(heroPhoto),
    upload(resumePdf),
  ])
  return { ...fields, bioPictureCloudinaryId, resumePdfCloudinaryId }
}

/** Remembers finished uploads, so trying again only sends what failed */
export function uploadOnce(upload: (file: File) => Promise<string>) {
  const uploads = new WeakMap<File, Promise<string>>()

  return (file: File) => {
    const existing = uploads.get(file)
    if (existing) return existing

    const started = upload(file).catch((error) => {
      uploads.delete(file)
      throw error
    })
    uploads.set(file, started)
    return started
  }
}
