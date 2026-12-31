import { afterEach, describe, expect, mock, test } from "bun:test"

let session: { user?: { name: string } } | null = null

mock.module("@/features/auth/config", () => ({ auth: async () => session }))

const { isAdmin, requireAdminPage } = await import("@/features/auth/isAdmin")

afterEach(() => {
  session = null
})

describe("isAdmin", () => {
  test("is only true for a session with a user", async () => {
    expect(await isAdmin()).toBe(false)
    session = {}
    expect(await isAdmin()).toBe(false)
    session = { user: { name: "admin" } }
    expect(await isAdmin()).toBe(true)
  })

  test("sends anyone else from an admin page to the login", async () => {
    await expect(requireAdminPage()).rejects.toMatchObject({
      digest: expect.stringContaining("/admin-login"),
    })
    session = { user: { name: "admin" } }
    expect(await requireAdminPage()).toBeUndefined()
  })
})
