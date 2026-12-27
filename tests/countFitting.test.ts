import { countFitting } from "@/features/Projects/utils/countFitting"
import { describe, expect, test } from "bun:test"

const options = { available: 100, gap: 10, indicatorWidth: 20 }

describe("countFitting", () => {
  test("shows everything when it fits, without room for the indicator", () => {
    expect(countFitting([45, 45], options)).toBe(2)
  })

  test("leaves room for the indicator when something is left out", () => {
    expect(countFitting([45, 45, 45], options)).toBe(1)
    expect(countFitting([30, 30, 45], options)).toBe(2)
  })

  test("always shows the first item, however long", () => {
    expect(countFitting([300, 20], options)).toBe(1)
  })
})
