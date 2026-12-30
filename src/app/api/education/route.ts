import {
  createEducationDb,
  deleteEducationDb,
  getEducationDb,
  updateEducationDb,
} from "@/features/education/db"
import {
  createEducationApiSchema,
  updateEducationApiSchema,
} from "@/features/education/schemas"
import { deleteByIdSchema } from "@/schemas/apiSchemas"
import { adminRoute, notFoundResponse, publicRoute } from "@/server/api/routes"
import { NextResponse } from "next/server"

/** Lists every Education Entry. */
export const GET = publicRoute({
  load: getEducationDb,
  failure: "Error fetching education",
})

/** Creates an Education Entry. */
export const POST = adminRoute({
  schema: createEducationApiSchema,
  failure: "Error creating education entry",
  handle: async (data) =>
    NextResponse.json(await createEducationDb(data), { status: 201 }),
})

/** Replaces the content of an Education Entry. */
export const PUT = adminRoute({
  schema: updateEducationApiSchema,
  failure: "Error updating education entry",
  handle: async (data) => {
    const updated = await updateEducationDb(data)
    if (!updated.length) return notFoundResponse()

    return NextResponse.json({
      message: "Updated education entry successfully",
    })
  },
})

/** Deletes an Education Entry. */
export const DELETE = adminRoute({
  schema: deleteByIdSchema,
  failure: "Error deleting education entry",
  handle: async (data) => {
    const deleted = await deleteEducationDb(data)
    if (!deleted.length) return notFoundResponse()

    return NextResponse.json({
      message: "Deleted education entry successfully",
    })
  },
})
