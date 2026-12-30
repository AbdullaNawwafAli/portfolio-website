import {
  createSkillsDb,
  deleteSkillsDb,
  getSkillsDb,
  updateSkillsDb,
} from "@/features/skills/db"
import {
  createSkillGroupApiSchema,
  updateSkillGroupApiSchema,
} from "@/features/skills/schemas"
import { deleteByIdSchema } from "@/schemas/apiSchemas"
import { adminRoute, notFoundResponse, publicRoute } from "@/server/api/routes"
import { deleteCloudinaryFiles } from "@/server/cloudinary/deleteCloudinaryFiles"
import { NextResponse } from "next/server"

/** Lists every Skill Group. */
export const GET = publicRoute({
  load: getSkillsDb,
  failure: "Error fetching skills",
})

/** Creates a Skill Group. */
export const POST = adminRoute({
  schema: createSkillGroupApiSchema,
  failure: "Error creating skill group",
  handle: async (data) =>
    NextResponse.json(await createSkillsDb(data), { status: 201 }),
})

/** Replaces the content of a Skill Group. */
export const PUT = adminRoute({
  schema: updateSkillGroupApiSchema,
  failure: "Error updating skill group",
  handle: async (data) => {
    const updated = await updateSkillsDb(data)
    if (!updated) return notFoundResponse()
    await deleteCloudinaryFiles(updated.removedFiles)

    return NextResponse.json({ message: "Updated skill group successfully" })
  },
})

/** Deletes a Skill Group. */
export const DELETE = adminRoute({
  schema: deleteByIdSchema,
  failure: "Error deleting skill group",
  handle: async (data) => {
    const deleted = await deleteSkillsDb(data)
    if (!deleted) return notFoundResponse()
    await deleteCloudinaryFiles(deleted.removedFiles)

    return NextResponse.json({ message: "Deleted skill group successfully" })
  },
})
