import { describe, expect, mock, test } from "bun:test"
import { createBioApiSchema } from "@/features/Hero/schemas/bioApiSchema"
import {
  draftToBio,
  EMPTY_HERO_DRAFT,
  getMissingHeroParts,
  HERO_PARTS,
  uploadOnce,
  type HeroDraft,
} from "@/features/Hero/features/AdminHero/utils/heroDraft"

const photo = new File(["photo"], "me.png", { type: "image/png" })
const resume = new File(["resume"], "cv.pdf", { type: "application/pdf" })

const fullDraft: HeroDraft = {
  fields: {
    greeting: "Hello, my name is",
    name: "Ada Lovelace",
    roleIntro: "and I am a",
    nameSubtext: "Mathematician",
    basedIn: "Based in",
    location: "London, United Kingdom",
    openTo: "open to",
    positions: "analytical engine work",
    heroDescription: "I write programs for engines that do not exist yet.",
    email: "ada@example.com",
    instagramUrl: "https://instagram.com/ada",
    linkedInUrl: "https://linkedin.com/in/ada",
    githubUrl: "https://github.com/ada",
  },
  heroPhoto: photo,
  resumePdf: resume,
}

const missingParts = (draft: HeroDraft) =>
  getMissingHeroParts(draft).map(({ part }) => part)

describe("setting up the hero", () => {
  test("starts with only the default texts filled in, listed in order", () => {
    const expected = HERO_PARTS.map(({ part }) => part).filter(
      (part) => !["greeting", "roleIntro", "basedIn", "location"].includes(part)
    )
    expect(missingParts(EMPTY_HERO_DRAFT)).toEqual(expected)
  })

  test("has nothing missing once every part is filled in", () => {
    expect(missingParts(fullDraft)).toEqual([])
    expect(missingParts({ ...fullDraft, resumePdf: undefined })).toEqual([
      "resumePdf",
    ])
  })

  test("can be published without saying what the Admin is open to", () => {
    const fields = { ...fullDraft.fields, openTo: "", positions: "" }
    expect(missingParts({ ...fullDraft, fields })).toEqual([])
  })

  test("becomes a Bio the API accepts, with each file in its place", async () => {
    const createBioData = await draftToBio(fullDraft, async (file) => file.name)
    expect(createBioData.bioPictureCloudinaryId).toBe("me.png")
    expect(createBioData.resumePdfCloudinaryId).toBe("cv.pdf")
    expect(createBioApiSchema.parse({ createBioData })).toEqual({
      createBioData,
    })
  })

  test("trying again only uploads the file that failed", async () => {
    let resumeFails = true
    const send = mock(async (file: File) => {
      if (file === resume && resumeFails) throw new Error("offline")
      return file.name
    })
    const upload = uploadOnce(send)

    expect(draftToBio(fullDraft, upload)).rejects.toThrow("offline")
    await Bun.sleep(0)
    resumeFails = false
    await draftToBio(fullDraft, upload)

    expect(send.mock.calls.map(([file]) => file.name)).toEqual([
      "me.png",
      "cv.pdf",
      "cv.pdf",
    ])
  })
})
