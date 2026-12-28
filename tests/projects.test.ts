import { describe, expect, test } from "bun:test"
import type { ProjectData } from "@/features/Projects/types/projectData"
import { withFeatured } from "@/features/Projects/utils/featuredProjects"
import { getNeighbours } from "@/features/Projects/utils/getNeighbours"
import { addMedia, removeMedia } from "@/features/Projects/utils/projectMedia"
import { moveItem } from "@/utils/moveItem"
import { romanNumeral } from "@/utils/romanNumeral"

const item = (key: string, isThumbnail = false) => ({ key, isThumbnail })
const thumbnails = (media: ReturnType<typeof item>[]) =>
  media.filter((m) => m.isThumbnail).map((m) => m.key)

describe("thumbnail", () => {
  test("goes to the first item added, and stays there", () => {
    const first = addMedia([], [item("a"), item("b")])
    expect(thumbnails(first)).toEqual(["a"])
    expect(thumbnails(addMedia(first, [item("c")]))).toEqual(["a"])
  })

  test("passes to the next item when removed, or else the last", () => {
    const middle = [item("a"), item("b", true), item("c")]
    expect(thumbnails(removeMedia(middle, 1))).toEqual(["c"])
    expect(thumbnails(removeMedia(middle, 0))).toEqual(["b"])
    expect(thumbnails(removeMedia([item("a"), item("b", true)], 1))).toEqual([
      "a",
    ])
    expect(removeMedia([item("a", true)], 0)).toEqual([])
  })
})

test("shows a new featured order the way the database sorts it", () => {
  const project = (id: string, startDate: string, finishDate: string | null) =>
    // Dates are strings once they have been through the API
    ({ id, name: id, startDate, finishDate }) as unknown as ProjectData
  const projects = [
    project("old", "2020-01-01", "2020-02-01"),
    project("recent", "2024-01-01", "2025-01-01"),
    project("ongoing", "2023-01-01", null),
    project("newer ongoing", "2024-01-01", null),
  ]
  const ids = (list: ProjectData[]) => list.map((p) => p.id)

  expect(ids(withFeatured(projects, ["old"]))).toEqual([
    "old",
    "newer ongoing",
    "ongoing",
    "recent",
  ])
  const two = withFeatured(projects, ["recent", "old"])
  expect(ids(two).slice(0, 2)).toEqual(["recent", "old"])
  expect(two.map((p) => p.featuredPosition)).toEqual([1, 2, null, null])
})

test("finds the projects on either side", () => {
  const [a, b, c] = [{ id: "a" }, { id: "b" }, { id: "c" }]
  expect(getNeighbours([a, b, c], "b")).toEqual({ previous: a, next: c })
  expect(getNeighbours([a, b, c], "a")).toEqual({ next: b })
  expect(getNeighbours([a, b, c], "c")).toEqual({ previous: b })
  expect(getNeighbours([a, b, c], "gone")).toEqual({})
})

test("moves an item either way", () => {
  expect(moveItem(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"])
  expect(moveItem(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"])
})

test("writes Roman numerals", () => {
  expect([1, 4, 9, 14, 40, 99].map(romanNumeral)).toEqual([
    "I",
    "IV",
    "IX",
    "XIV",
    "XL",
    "XCIX",
  ])
})
