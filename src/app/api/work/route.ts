import { workDb } from "@/features/background/data/db"
import { createWorkApiSchema } from "@/features/background/data/schemas"
import { crudRoutes } from "@/server/api/crudRoutes"

/** Lists, adds, replaces and deletes Work Entries. */
export const { GET, POST, PUT, DELETE } = crudRoutes({
  noun: "work entry",
  schema: createWorkApiSchema,
  ...workDb,
})
