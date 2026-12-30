import { afterEach, describe, expect, mock, test } from "bun:test"
import z from "zod"

let session: { user?: { name: string } } | null = null
mock.module("@/features/auth/config", () => ({ auth: async () => session }))

const { crudRoutes } = await import("@/server/api/crudRoutes")

const id = crypto.randomUUID()
const update = mock(async (change: { id: string }) =>
  change.id === id ? { id } : null
)
const routes = crudRoutes({
  noun: "thing",
  schema: z.object({ name: z.string().min(1) }),
  list: async () => [{ id }],
  create: async () => ({ id }),
  update,
  remove: async () => {
    throw new Error("secret database detail")
  },
})

const request = (body: unknown) =>
  new Request("http://localhost/api", {
    method: "POST",
    body: JSON.stringify(body),
  })

afterEach(() => {
  session = null
  update.mockClear()
})

describe("crud routes", () => {
  test("anyone can list, but a signed-out change never runs", async () => {
    expect((await routes.GET()).status).toBe(200)
    const res = await routes.PUT(request({ id, updatedData: { name: "a" } }))
    expect(res.status).toBe(401)
    expect(update).not.toHaveBeenCalled()
  })

  test("an update passes on only the fields of the schema", async () => {
    session = { user: { name: "admin" } }
    const res = await routes.PUT(
      request({ id, updatedData: { name: "a", id: "other", extra: 1 } })
    )
    expect(await res.json()).toEqual({ id })
    expect(update).toHaveBeenCalledWith({ id, updatedData: { name: "a" } })
  })

  test("answers 400 for bad content and 404 for an unknown id", async () => {
    session = { user: { name: "admin" } }
    const bad = await routes.PUT(request({ id, updatedData: { name: "" } }))
    expect(bad.status).toBe(400)
    const unknown = await routes.PUT(
      request({ id: crypto.randomUUID(), updatedData: { name: "a" } })
    )
    expect(unknown.status).toBe(404)
  })

  test("a failure doesn't reveal its cause", async () => {
    session = { user: { name: "admin" } }
    const res = await routes.DELETE(request({ id }))
    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ message: "Error deleting thing" })
  })
})
