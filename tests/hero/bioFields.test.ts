import { describe, expect, test } from "bun:test"
import { updateBioApiSchema } from "@/features/hero/data/schemas"
import { getBioFieldError, mergeBioField } from "@/features/hero/data/bioFields"

const bio = {
  id: crypto.randomUUID(),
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
  bioPictureCloudinaryId: "photo",
  resumePdfCloudinaryId: "resume",
  instagramUrl: "https://instagram.com/ada",
  linkedInUrl: "https://linkedin.com/in/ada",
  githubUrl: "https://github.com/ada",
}

describe("editing one bio field", () => {
  test("changes that field and keeps the others", () => {
    const { id, updatedData } = mergeBioField(bio, "greeting", "Hi, I'm")
    expect(id).toBe(bio.id)
    expect({ ...bio, ...updatedData }).toEqual({ ...bio, greeting: "Hi, I'm" })
  })

  test("sends a body the API accepts, without the photo or resume", () => {
    const body = mergeBioField(bio, "email", "new@example.com")
    expect(updateBioApiSchema.parse(body)).toEqual(body)
    expect(body.updatedData).not.toHaveProperty("bioPictureCloudinaryId")
  })

  test("replaces one file and leaves the other out", () => {
    const body = mergeBioField(bio, "bioPictureCloudinaryId", "new-photo")
    expect(updateBioApiSchema.parse(body)).toEqual(body)
    expect(body.updatedData.bioPictureCloudinaryId).toBe("new-photo")
    expect(body.updatedData).not.toHaveProperty("resumePdfCloudinaryId")
  })

  test("validates only the field being edited", () => {
    expect(getBioFieldError("name", "Ada Lovelace")).toBeNull()
    expect(getBioFieldError("name", "Ada")).toContain("at least 5")
    expect(getBioFieldError("greeting", "")).toContain("required")
    expect(getBioFieldError("roleIntro", "a".repeat(61))).toContain("60")
    expect(getBioFieldError("basedIn", "")).toContain("required")
    expect(getBioFieldError("location", "Atlantis")).toContain("from the list")
    expect(getBioFieldError("openTo", "")).toBeNull()
    expect(getBioFieldError("positions", "")).toBeNull()
    expect(getBioFieldError("positions", "a".repeat(101))).toContain("100")
    expect(getBioFieldError("heroDescription", "a".repeat(2000))).toBeNull()
    expect(getBioFieldError("email", "nope")).not.toBeNull()
  })
})
