import { syncSkillTags } from "@/features/projects/tagsDb"
import { CloudinaryFile } from "@/server/cloudinary/deleteCloudinaryFiles"
import { db } from "@/server/db/drizzle"
import {
  educationTable,
  skillInfoTable,
  skillTypeTable,
  workTable,
} from "@/server/db/drizzle/schema/index"
import { getRemovedFiles } from "@/utils/getRemovedFiles"
import { and, asc, desc, eq, notInArray } from "drizzle-orm"
import type {
  EducationInput,
  SkillGroupInput,
  Update,
  WorkInput,
} from "./types"

/**
 * Reads every Work Entry, most recent first. Postgres puts Ongoing entries,
 * which have no finish date, before the rest.
 */
export const getWorkDb = () =>
  db.query.workTable.findMany({
    orderBy: [desc(workTable.finishDate), desc(workTable.startDate)],
  })

/** Adds a Work Entry and returns its id. */
export async function createWorkDb(input: WorkInput) {
  const [work] = await db
    .insert(workTable)
    .values(input)
    .returning({ id: workTable.id })
  return work
}

/** Replaces a Work Entry. Returns null when it doesn't exist. */
export async function updateWorkDb({ id, updatedData }: Update<WorkInput>) {
  const [work] = await db
    .update(workTable)
    .set(updatedData)
    .where(eq(workTable.id, id))
    .returning({ id: workTable.id })
  return work ?? null
}

/** Deletes a Work Entry. Returns null when it doesn't exist. */
export async function deleteWorkDb({ id }: { id: string }) {
  const [work] = await db
    .delete(workTable)
    .where(eq(workTable.id, id))
    .returning({ id: workTable.id })
  return work ?? null
}

/** Reads every Education Entry, in the same order as the Work Entries. */
export const getEducationDb = () =>
  db.query.educationTable.findMany({
    orderBy: [desc(educationTable.finishDate), desc(educationTable.startDate)],
  })

/** Adds an Education Entry and returns its id. */
export async function createEducationDb(input: EducationInput) {
  const [education] = await db
    .insert(educationTable)
    .values(input)
    .returning({ id: educationTable.id })
  return education
}

/** Replaces an Education Entry. Returns null when it doesn't exist. */
export async function updateEducationDb({
  id,
  updatedData,
}: Update<EducationInput>) {
  const [education] = await db
    .update(educationTable)
    .set(updatedData)
    .where(eq(educationTable.id, id))
    .returning({ id: educationTable.id })
  return education ?? null
}

/** Deletes an Education Entry. Returns null when it doesn't exist. */
export async function deleteEducationDb({ id }: { id: string }) {
  const [education] = await db
    .delete(educationTable)
    .where(eq(educationTable.id, id))
    .returning({ id: educationTable.id })
  return education ?? null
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
