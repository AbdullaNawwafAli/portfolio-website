import {
  createEducationDb,
  deleteEducationDb,
  getEducationDb,
  updateEducationDb,
} from "@/features/background/db"
import { createEducationApiSchema } from "@/features/background/schemas"
import { crudRoutes } from "@/server/api/crudRoutes"

/** Lists, adds, replaces and deletes Education Entries. */
export const { GET, POST, PUT, DELETE } = crudRoutes({
  noun: "education entry",
  schema: createEducationApiSchema,
  list: getEducationDb,
  create: createEducationDb,
  update: updateEducationDb,
  remove: deleteEducationDb,
})
