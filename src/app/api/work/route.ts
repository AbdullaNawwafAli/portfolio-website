import {
  createWorkDb,
  deleteWorkDb,
  getWorkDb,
  updateWorkDb,
} from "@/features/work/db"
import {
  createWorkApiSchema,
  updateWorkApiSchema,
} from "@/features/work/schemas"
import { deleteByIdSchema } from "@/schemas/apiSchemas"
import { adminRoute, notFoundResponse, publicRoute } from "@/server/api/routes"
import { NextResponse } from "next/server"

/** Lists every Work Entry. */
export const GET = publicRoute({
  load: getWorkDb,
  failure: "Error fetching work",
})

/** Creates a Work Entry. */
export const POST = adminRoute({
  schema: createWorkApiSchema,
  failure: "Error creating work entry",
  handle: async (data) =>
    NextResponse.json(await createWorkDb(data), { status: 201 }),
})

/** Replaces the content of a Work Entry. */
export const PUT = adminRoute({
  schema: updateWorkApiSchema,
  failure: "Error updating work entry",
  handle: async (data) => {
    const updated = await updateWorkDb(data)
    if (!updated.length) return notFoundResponse()

    return NextResponse.json({ message: "Updated work entry successfully" })
  },
})

/** Deletes a Work Entry. */
export const DELETE = adminRoute({
  schema: deleteByIdSchema,
  failure: "Error deleting work entry",
  handle: async (data) => {
    const deleted = await deleteWorkDb(data)
    if (!deleted.length) return notFoundResponse()

    return NextResponse.json({ message: "Deleted work entry successfully" })
  },
})
