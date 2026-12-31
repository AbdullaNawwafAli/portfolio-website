import { describe, expect, test } from "bun:test"
import {
  fromFormLocation,
  toFormLocation,
} from "@/features/background/components/forms/shared/entryLocation"

describe("an entry's location in the form", () => {
  test("is the city and country picked from the list", () => {
    const place = { city: "Malé", country: "Maldives" }
    expect(toFormLocation(place)).toBe("Malé, Maldives")
    expect(fromFormLocation("Malé, Maldives")).toEqual(place)
  })

  test("names a city state once, but saves both", () => {
    const place = { city: "Singapore", country: "Singapore" }
    expect(toFormLocation(place)).toBe("Singapore")
    expect(fromFormLocation("Singapore")).toEqual(place)
  })

  test("is kept when it is not on the list", () => {
    const place = { city: "Atlantis", country: "Ocean" }
    expect(fromFormLocation(toFormLocation(place), place)).toEqual(place)
  })

  test("has to be picked when there is no city yet", () => {
    expect(toFormLocation({ city: null, country: "Maldives" })).toBe("")
    expect(toFormLocation()).toBe("")
  })
})
