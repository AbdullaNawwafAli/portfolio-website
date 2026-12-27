import { afterEach, describe, expect, mock, test } from "bun:test"

let session: { user?: { name: string } } | null = null
const upload = mock(async () => ({ public_id: "uploaded" }))
const deleteWorkDb = mock(async () => [] as { id: string }[])

mock.module("@/app/auth", () => ({ auth: async () => session }))
mock.module("@/lib/cloudinary", () => ({ default: { uploader: { upload } } }))
// Any query reaching the database in these tests is a bug
mock.module("@/server/db/drizzle", () => ({ db: {} }))
mock.module("@/features/Hero/features/WorkSheet/server/queries/work", () => ({
  deleteWorkDb,
  getWorkDb: mock(),
  createWorkDb: mock(),
  updateWorkDb: mock(),
}))

const routes = {
  bio: await import("@/app/api/bio/route"),
  work: await import("@/app/api/work/route"),
  education: await import("@/app/api/education/route"),
  skills: await import("@/app/api/skills/route"),
  projects: await import("@/app/api/projects/route"),
  featured: await import("@/app/api/projects/featured/route"),
  upload: await import("@/app/api/cloudinary/file-upload/route"),
}

const request = (method: string, body: unknown = {}) =>
  new Request("http://localhost/api", { method, body: JSON.stringify(body) })

const writes = Object.entries(routes).flatMap(([name, route]) =>
  Object.entries(route)
    .filter(([method]) => ["POST", "PUT", "PATCH", "DELETE"].includes(method))
    .map(
      ([method, handler]) =>
        [
          `${method} ${name}`,
          method,
          handler as (req: Request) => Promise<Response>,
        ] as const
    )
)

afterEach(() => {
  session = null
})

describe("API writes", () => {
  test("covers every write handler", () => {
    expect(writes).toHaveLength(16)
  })

  test.each(writes)("%s returns 401 when signed out", async (_, method, fn) => {
    expect((await fn(request(method))).status).toBe(401)
  })

  test.each(writes)("%s returns 400 for a bad body", async (_, method, fn) => {
    session = { user: { name: "admin" } }
    expect((await fn(request(method))).status).toBe(400)
  })

  test("a session without a user is not enough", async () => {
    session = {}
    expect((await routes.work.DELETE(request("DELETE"))).status).toBe(401)
  })

  test("deleting something that does not exist returns 404", async () => {
    session = { user: { name: "admin" } }
    const body = { id: crypto.randomUUID() }
    const res = await routes.work.DELETE(request("DELETE", body))
    expect(res.status).toBe(404)
    expect(deleteWorkDb).toHaveBeenCalledWith(body)
  })

  test("uploads only accept file data, not URLs or paths", async () => {
    session = { user: { name: "admin" } }
    for (const base64File of ["/etc/passwd", "https://example.com/a.png"]) {
      const res = await routes.upload.POST(request("POST", { base64File }))
      expect(res.status).toBe(400)
    }
    expect(upload).not.toHaveBeenCalled()
  })
})
