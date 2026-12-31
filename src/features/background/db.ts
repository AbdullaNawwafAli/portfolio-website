import { syncSkillTags } from "@/features/projects/data/tagsDb"
import type { Update } from "@/schemas/apiSchemas"
import type { CloudinaryFile } from "@/server/cloudinary"
import { db } from "@/server/db/drizzle"
import {
  educationTable,
  skillInfoTable,
  skillTypeTable,
  workTable,
} from "@/server/db/drizzle/schema/index"
import { getRemovedFiles } from "@/utils/getRemovedFiles"
import { and, asc, desc, eq, notInArray } from "drizzle-orm"
import type { EducationInput, SkillGroupInput, WorkInput } from "./types"

/** The table of the Work Entries or of the Education Entries */
type DatedTable = typeof workTable | typeof educationTable

/**
 * Makes the queries that add, replace and delete the entries of a table. They
 * return the entry's id, or null when it doesn't exist.
 */
const entryQueries = <TInput extends WorkInput | EducationInput>(
  table: DatedTable
) => ({
  create: async (input: TInput) => {
    const [entry] = await db
      .insert(table)
      .values(input)
      .returning({ id: table.id })
    return entry
  },
  update: async ({ id, updatedData }: Update<TInput>) => {
    const [entry] = await db
      .update(table)
      .set(updatedData)
      .where(eq(table.id, id))
      .returning({ id: table.id })
    return entry ?? null
  },
  remove: async ({ id }: { id: string }) => {
    const [entry] = await db
      .delete(table)
      .where(eq(table.id, id))
      .returning({ id: table.id })
    return entry ?? null
  },
})

/**
 * The queries for Work Entries. They are listed most recent first: Postgres puts
 * Ongoing entries, which have no finish date, before the rest.
 */
export const workDb = {
  ...entryQueries<WorkInput>(workTable),
  list: () =>
    db.query.workTable.findMany({
      orderBy: [desc(workTable.finishDate), desc(workTable.startDate)],
    }),
}

/** The queries for Education Entries, listed in the same order. */
export const educationDb = {
  ...entryQueries<EducationInput>(educationTable),
  list: () =>
    db.query.educationTable.findMany({
      orderBy: [
        desc(educationTable.finishDate),
        desc(educationTable.startDate),
      ],
    }),
}

/**
 * Reads every Skill Group in alphabetical order, with its Skills in their own
 * order.
 */
export async function getSkillsDb() {
  const skillGroups = await db.query.skillTypeTable.findMany({
    orderBy: asc(skillTypeTable.skillGroupName),
    with: {
      skills: { orderBy: asc(skillInfoTable.order) },
    },
  })
  return skillGroups
}

/** Adds a Skill Group with its Skills, and returns its id. */
export async function createSkillsDb(input: SkillGroupInput) {
  return db.transaction(async (tx) => {
    const [skillGroup] = await tx
      .insert(skillTypeTable)
      .values({ skillGroupName: input.skillGroupName })
      .returning({ id: skillTypeTable.id })

    await tx.insert(skillInfoTable).values(
      input.skills.map((skill, order) => ({
        order,
        skillName: skill.skillName,
        skillLogoCloudinaryId: skill.skillLogoCloudinaryId,
        skillGroupId: skillGroup.id,
      }))
    )

    return skillGroup
  })
}

/**
 * Replaces a Skill Group with its Skills. Skills keep their id, because Tags
 * are linked to it. Returns the logos that are no longer used, or null when the
 * group doesn't exist.
 */
export async function updateSkillsDb({
  id,
  updatedData,
}: Update<SkillGroupInput>) {
  return db.transaction(async (tx) => {
    const [skillGroup] = await tx
      .update(skillTypeTable)
      .set({ skillGroupName: updatedData.skillGroupName })
      .where(eq(skillTypeTable.id, id))
      .returning({ id: skillTypeTable.id })

    if (!skillGroup) return null

    const previous = await tx.query.skillInfoTable.findMany({
      where: eq(skillInfoTable.skillGroupId, id),
    })
    const previousIds = new Set(previous.map((skill) => skill.id))

    const savedIds: string[] = []
    for (const [order, skill] of updatedData.skills.entries()) {
      const values = {
        skillName: skill.skillName,
        skillLogoCloudinaryId: skill.skillLogoCloudinaryId,
        skillGroupId: id,
        order,
      }

      if (skill.id && previousIds.has(skill.id)) {
        await tx
          .update(skillInfoTable)
          .set(values)
          .where(eq(skillInfoTable.id, skill.id))
        savedIds.push(skill.id)
      } else {
        const [created] = await tx
          .insert(skillInfoTable)
          .values(values)
          .returning({ id: skillInfoTable.id })
        savedIds.push(created.id)
      }
    }

    await tx
      .delete(skillInfoTable)
      .where(
        and(
          eq(skillInfoTable.skillGroupId, id),
          notInArray(skillInfoTable.id, savedIds)
        )
      )
    await syncSkillTags(
      tx,
      updatedData.skills.map(({ skillName }, index) => ({
        id: savedIds[index],
        skillName,
      }))
    )

    return {
      id,
      removedFiles: getRemovedFiles(
        toCloudinaryFiles(previous),
        toCloudinaryFiles(updatedData.skills)
      ),
    }
  })
}

/**
 * Deletes a Skill Group with its Skills. Returns their logos, or null when the
 * group doesn't exist.
 */
export async function deleteSkillsDb({ id }: { id: string }) {
  return db.transaction(async (tx) => {
    const skills = await tx.query.skillInfoTable.findMany({
      where: eq(skillInfoTable.skillGroupId, id),
    })

    const [skillGroup] = await tx
      .delete(skillTypeTable)
      .where(eq(skillTypeTable.id, id))
      .returning({ id: skillTypeTable.id })

    if (!skillGroup) return null

    return { id, removedFiles: toCloudinaryFiles(skills) }
  })
}

/** Turns the logos of Skills into the files to delete from Cloudinary. */
function toCloudinaryFiles(
  skills: { skillLogoCloudinaryId: string }[]
): CloudinaryFile[] {
  return skills.map((skill) => ({
    cloudinaryId: skill.skillLogoCloudinaryId,
    resourceType: "image",
  }))
}
