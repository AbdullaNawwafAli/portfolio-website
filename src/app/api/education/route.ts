import { educationDb } from "@/features/background/data/db"
import { createEducationApiSchema } from "@/features/background/data/schemas"
import { crudRoutes } from "@/server/api/crudRoutes"

/** Lists, adds, replaces and deletes Education Entries. */
export const { GET, POST, PUT, DELETE } = crudRoutes({
  noun: "education entry",
  schema: createEducationApiSchema,
  ...educationDb,
})
