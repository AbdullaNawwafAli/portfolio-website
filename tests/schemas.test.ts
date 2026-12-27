import { describe, expect, test } from "bun:test"
import { createEducationSchema } from "@/features/Hero/features/EducationSheet/schemas/createEducationSchema"
import { createWorkSchema } from "@/features/Hero/features/WorkSheet/schemas/createWorkSchema"
import { createWorkApiSchema } from "@/features/Hero/features/WorkSheet/schemas/workApiSchema"
import {
  createProjectApiSchema,
  updateFeaturedApiSchema,
} from "@/features/Projects/schemas/projectApiSchema"

const work = {
  companyName: "Acme",
  jobTitle: "Engineer",
  country: "Maldives",
  city: "Malé",
  startDate: "2024-01-01T00:00:00.000Z",
}

const project = {
  name: "Site",
  description: "A site",
  startDate: "2024-01-01T00:00:00.000Z",
  finishDate: "2024-02-01T00:00:00.000Z",
  liveUrl: "https://example.com",
  sourceUrl: null,
  featured: true,
  media: [
    {
      cloudinaryId: "a",
      type: "img",
      description: "",
      alt: "a",
      isThumbnail: true,
    },
  ],
  tags: [{ text: "React", skillId: null }],
}

describe("finish dates", () => {
  test("null and missing both mean ongoing", () => {
    expect(createWorkApiSchema.parse(work).finishDate).toBeNull()
    expect(
      createWorkApiSchema.parse({ ...work, finishDate: null }).finishDate
    ).toBeNull()
  })

  const education = {
    institute: "MIT",
    study: "CS",
    location: "Boston, United States",
    startDate: new Date(2024, 0, 1),
    finishDate: undefined as Date | undefined,
    isOngoing: false,
  }
  const workForm = {
    companyName: "Acme",
    jobTitle: "Engineer",
    location: "Malé, Maldives",
    startDate: new Date(2024, 0, 1),
    finishDate: undefined as Date | undefined,
    isOngoing: false,
    responsibilities: [],
  }
  const forms = [
    ["education", createEducationSchema, education],
    ["work", createWorkSchema, workForm],
  ] as const

  for (const [name, schema, entry] of forms) {
    const isValid = (changes: object) =>
      schema.safeParse({ ...entry, ...changes }).success

    test(`${name} form accepts a blank finish date only when ongoing`, () => {
      expect(isValid({ isOngoing: true })).toBe(true)
      expect(isValid({ isOngoing: false })).toBe(false)
    })

    test(`${name} form always needs a start date`, () => {
      expect(isValid({ startDate: undefined, isOngoing: true })).toBe(false)
    })

    test(`${name} form rejects a finish date before the start date`, () => {
      expect(isValid({ finishDate: new Date(2023, 11, 31) })).toBe(false)
      expect(isValid({ finishDate: new Date(2024, 0, 1) })).toBe(true)
      // The date is ignored, and not saved, while ongoing
      expect(
        isValid({ finishDate: new Date(2023, 11, 31), isOngoing: true })
      ).toBe(true)
    })

    test(`${name} form reports date problems along with blank fields`, () => {
      const result = schema.safeParse({
        ...entry,
        location: "",
        finishDate: new Date(2023, 11, 31),
      })
      const paths = result.error?.issues.map((issue) => issue.path[0])
      expect(paths).toEqual(["location", "finishDate"])
    })
  }
})

describe("project body", () => {
  test("turns ISO strings into dates", () => {
    const parsed = createProjectApiSchema.parse(project)
    expect(parsed.finishDate).toEqual(new Date("2024-02-01T00:00:00.000Z"))
  })

  const isValid = (changes: object) =>
    createProjectApiSchema.safeParse({ ...project, ...changes }).success
  const [photo] = project.media

  test("needs a Cloudinary id on every media item", () => {
    expect(isValid({ media: [{ ...photo, cloudinaryId: undefined }] })).toBe(
      false
    )
  })

  test("needs exactly one thumbnail", () => {
    expect(isValid({ media: [photo, photo] })).toBe(false)
    expect(isValid({ media: [{ ...photo, isThumbnail: false }] })).toBe(false)
    expect(isValid({ media: [photo, { ...photo, isThumbnail: false }] })).toBe(
      true
    )
  })

  test("saves a blank caption as none", () => {
    const [media] = createProjectApiSchema.parse(project).media
    expect(media.description).toBeNull()
  })

  test("only takes web links", () => {
    expect(isValid({ sourceUrl: "https://github.com/a/b" })).toBe(true)
    for (const sourceUrl of ["javascript:alert(1)", "example.com", ""]) {
      expect(isValid({ sourceUrl })).toBe(false)
    }
  })

  test("can't finish before it starts", () => {
    expect(isValid({ finishDate: "2023-01-01T00:00:00.000Z" })).toBe(false)
  })
})

describe("featured order", () => {
  const isValid = (ids: string[]) =>
    updateFeaturedApiSchema.safeParse({ ids }).success
  const ids = Array.from({ length: 6 }, () => crypto.randomUUID())

  test("takes up to five different projects", () => {
    expect(isValid([])).toBe(true)
    expect(isValid(ids.slice(0, 5))).toBe(true)
    expect(isValid(ids)).toBe(false)
    expect(isValid([ids[0], ids[0]])).toBe(false)
  })
})
