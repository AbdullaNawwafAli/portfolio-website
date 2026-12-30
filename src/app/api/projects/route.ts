import { FEATURED_LIMIT_MESSAGE } from "@/features/projects/constants"
import {
  createProjectDb,
  deleteProjectDb,
  FeaturedLimitError,
  getProjectsDb,
  updateProjectDb,
} from "@/features/projects/db"
import { createProjectApiSchema } from "@/features/projects/schemas"
import { crudRoutes } from "@/server/api/crudRoutes"
import { NextResponse } from "next/server"

/** Tells the Admin that too many projects would be featured. */
const explainFeaturedLimit = (error: unknown) =>
  error instanceof FeaturedLimitError
    ? NextResponse.json({ message: FEATURED_LIMIT_MESSAGE }, { status: 409 })
    : undefined

/** Lists, adds, replaces and deletes Projects. */
export const { GET, POST, PUT, DELETE } = crudRoutes({
  noun: "project",
  schema: createProjectApiSchema,
  list: getProjectsDb,
  create: createProjectDb,
  update: updateProjectDb,
  remove: deleteProjectDb,
  explainError: explainFeaturedLimit,
})
