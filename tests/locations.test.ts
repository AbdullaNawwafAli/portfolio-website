import { describe, expect, test } from "bun:test"
import { DEFAULT_LOCATION } from "@/features/Hero/constants/greeting"
import { findLocation, LOCATIONS } from "@/features/Hero/utils/locations"
import { withoutAccents } from "@/utils/textUtils"

describe("the cities a Bio can be based in", () => {
  test("each have their own label, which fits in the database", () => {
    const labels = LOCATIONS.map(({ label }) => label)
    expect(new Set(labels).size).toBe(labels.length)
    expect(Math.max(...labels.map((label) => label.length))).toBeLessThan(101)
  })

  test("all have a real time zone", () => {
    for (const { timeZone } of LOCATIONS) {
      expect(() => new Intl.DateTimeFormat("en-US", { timeZone })).not.toThrow()
    }
  })

  test("include the one a Bio starts with", () => {
    expect(findLocation(DEFAULT_LOCATION)?.timeZone).toBe("Indian/Maldives")
    expect(findLocation("Atlantis")).toBeUndefined()
  })

  test("can be found without typing accents", () => {
    expect(withoutAccents("Malé, São Paulo")).toBe("Male, Sao Paulo")
  })
})
