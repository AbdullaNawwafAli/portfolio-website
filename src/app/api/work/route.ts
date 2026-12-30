import {
  createWorkDb,
  deleteWorkDb,
  getWorkDb,
  updateWorkDb,
} from "@/features/background/db"
import { createWorkApiSchema } from "@/features/background/schemas"
import { crudRoutes } from "@/server/api/crudRoutes"

/** Lists, adds, replaces and deletes Work Entries. */
export const { GET, POST, PUT, DELETE } = crudRoutes({
  noun: "work entry",
  schema: createWorkApiSchema,
  list: getWorkDb,
  create: createWorkDb,
  update: updateWorkDb,
  remove: deleteWorkDb,
})
