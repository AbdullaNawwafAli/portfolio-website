import { describe, expect, test } from "bun:test"
import { createEducationSchema } from "@/features/Hero/features/EducationSheet/schemas/createEducationSchema"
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

  test("education form accepts a blank finish date but not a blank start", () => {
    const entry = { institute: "MIT", study: "CS", country: "US" }
    const startDate = new Date()
    expect(
      createEducationSchema.safeParse({
        ...entry,
        startDate,
        finishDate: undefined,
      }).success
    ).toBe(true)
    expect(
      createEducationSchema.safeParse({
        ...entry,
        startDate: undefined,
        finishDate: undefined,
      }).success
    ).toBe(false)
  })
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
