import { FEATURED_LIMIT_MESSAGE } from "@/features/projects/constants"
import {
  createProjectDb,
  deleteProjectDb,
  FeaturedLimitError,
  getProjectsDb,
  updateProjectDb,
} from "@/features/projects/db"
import {
  createProjectApiSchema,
  updateProjectApiSchema,
} from "@/features/projects/schemas"
import { deleteByIdSchema } from "@/schemas/apiSchemas"
import { adminRoute, notFoundResponse, publicRoute } from "@/server/api/routes"
import { deleteCloudinaryFiles } from "@/server/cloudinary/deleteCloudinaryFiles"
import { NextResponse } from "next/server"

/** Tells the Admin that too many projects would be featured. */
const explainFeaturedLimit = (error: unknown) =>
  error instanceof FeaturedLimitError
    ? NextResponse.json({ message: FEATURED_LIMIT_MESSAGE }, { status: 409 })
    : undefined

/** Lists every Project. */
export const GET = publicRoute({
  load: getProjectsDb,
  failure: "Error fetching projects",
})

/** Creates a Project. */
export const POST = adminRoute({
  schema: createProjectApiSchema,
  failure: "Error creating project",
  explainError: explainFeaturedLimit,
  handle: async (data) =>
    NextResponse.json(await createProjectDb(data), { status: 201 }),
})

/** Replaces the content of a Project. */
export const PUT = adminRoute({
  schema: updateProjectApiSchema,
  failure: "Error updating project",
  explainError: explainFeaturedLimit,
  handle: async (data) => {
    const updated = await updateProjectDb(data)
    if (!updated) return notFoundResponse()
    await deleteCloudinaryFiles(updated.removedFiles)

    return NextResponse.json({ message: "Updated project successfully" })
  },
})

/** Deletes a Project. */
export const DELETE = adminRoute({
  schema: deleteByIdSchema,
  failure: "Error deleting project",
  handle: async (data) => {
    const deleted = await deleteProjectDb(data)
    if (!deleted) return notFoundResponse()
    await deleteCloudinaryFiles(deleted.removedFiles)

    return NextResponse.json({ message: "Deleted project successfully" })
  },
})
