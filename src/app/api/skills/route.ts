import {
  createSkillsDb,
  deleteSkillsDb,
  getSkillsDb,
  updateSkillsDb,
} from "@/features/background/data/db"
import { createSkillGroupApiSchema } from "@/features/background/data/schemas"
import { crudRoutes } from "@/server/api/crudRoutes"

/** Lists, adds, replaces and deletes Skill Groups. */
export const { GET, POST, PUT, DELETE } = crudRoutes({
  noun: "skill group",
  schema: createSkillGroupApiSchema,
  list: getSkillsDb,
  create: createSkillsDb,
  update: updateSkillsDb,
  remove: deleteSkillsDb,
})
