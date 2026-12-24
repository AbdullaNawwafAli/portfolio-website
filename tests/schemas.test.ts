import { describe, expect, test } from "bun:test"
import { createEducationSchema } from "@/features/Hero/features/EducationSheet/schemas/createEducationSchema"
import { createWorkSchema } from "@/features/Hero/features/WorkSheet/schemas/createWorkSchema"
import { createWorkApiSchema } from "@/features/Hero/features/WorkSheet/schemas/workApiSchema"
import { createProjectApiSchema } from "@/features/Projects/schemas/projectApiSchema"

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
  order: 0,
  featured: true,
  media: [
    { cloudinaryId: "a", type: "img", description: "d", alt: "a", order: 0 },
  ],
  tags: ["React"],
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

  test("needs a Cloudinary id on every media item", () => {
    const media = [{ type: "img", description: "d", alt: "a", order: 0 }]
    expect(
      createProjectApiSchema.safeParse({ ...project, media }).success
    ).toBe(false)
  })
})
