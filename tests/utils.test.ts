import { afterEach, describe, expect, test } from "bun:test"
import { apiUrl } from "@/lib/apiUrl"
import { formatDate, formatDateRange, toUtcDate } from "@/utils/dateUtils"
import { getRemovedFiles } from "@/utils/getRemovedFiles"

const originalTimezone = process.env.TZ
const originalApiUrl = process.env.NEXT_PUBLIC_API_URL

afterEach(() => {
  process.env.TZ = originalTimezone
  process.env.NEXT_PUBLIC_API_URL = originalApiUrl
  Reflect.deleteProperty(globalThis, "window")
})

describe("dates", () => {
  test.each(["Pacific/Kiritimati", "America/Los_Angeles", "UTC"])(
    "a stored date shows the same day in %s",
    (timezone) => {
      process.env.TZ = timezone
      expect(formatDate("2024-03-01T00:00:00.000Z")).toBe("01 Mar 2024")
      expect(formatDate(toUtcDate(new Date(2024, 2, 1)))).toBe("01 Mar 2024")
    }
  )

  test("no finish date shows as present", () => {
    expect(formatDateRange("2024-03-01T00:00:00.000Z", null, "MMM yyyy")).toBe(
      "Mar 2024 – present"
    )
  })
})

describe("apiUrl", () => {
  test("is absolute on the server and relative in the browser", () => {
    process.env.NEXT_PUBLIC_API_URL = "https://example.com"
    expect(apiUrl("/api/bio")).toBe("https://example.com/api/bio")

    Object.assign(globalThis, { window: {} })
    expect(apiUrl("/api/bio")).toBe("/api/bio")
  })
})

describe("getRemovedFiles", () => {
  test("returns only files the edit dropped, whatever the order", () => {
    const [a, b, c] = ["a", "b", "c"].map((cloudinaryId) => ({ cloudinaryId }))
    expect(getRemovedFiles([a, b], [c, a])).toEqual([b])
    expect(getRemovedFiles([a, b], [b, a])).toEqual([])
  })
})
