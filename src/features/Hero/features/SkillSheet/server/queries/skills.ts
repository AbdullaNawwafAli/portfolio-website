import {
  createSkillGroupDataDto,
  deleteSkillGroupDataDto,
  updateSkillGroupDataDto,
} from "@/features/Hero/features/SkillSheet/types/skills"
import { syncSkillTags } from "@/features/Projects/server/queries/tags"
import { CloudinaryFile } from "@/server/cloudinary/deleteCloudinaryFiles"
import { db } from "@/server/db/drizzle"
import { skillInfoTable, skillTypeTable } from "@/server/db/drizzle/schema"
import { getRemovedFiles } from "@/utils/getRemovedFiles"
import { and, asc, eq, notInArray } from "drizzle-orm"

export async function getSkillsDb() {
  const skillGroups = await db.query.skillTypeTable.findMany({
    orderBy: asc(skillTypeTable.skillGroupName),
    with: {
      skills: { orderBy: asc(skillInfoTable.order) },
    },
  })
  return skillGroups
}

export async function createSkillsDb(
  createSkillGroupData: createSkillGroupDataDto
) {
  return db.transaction(async (tx) => {
    const [skillGroup] = await tx
      .insert(skillTypeTable)
      .values({ skillGroupName: createSkillGroupData.skillGroupName })
      .returning({ id: skillTypeTable.id })

    await tx.insert(skillInfoTable).values(
      createSkillGroupData.skills.map((skill, order) => ({
        order,
        skillName: skill.skillName,
        skillLogoCloudinaryId: skill.skillLogoCloudinaryId,
        skillGroupId: skillGroup.id,
      }))
    )

    return skillGroup
  })
}

export async function updateSkillsDb({
  id,
  updatedData,
}: updateSkillGroupDataDto) {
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

    // Skills keep their id, because project tags are linked to it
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

export async function deleteSkillsDb({ id }: deleteSkillGroupDataDto) {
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

function toCloudinaryFiles(
  skills: { skillLogoCloudinaryId: string }[]
): CloudinaryFile[] {
  return skills.map((skill) => ({
    cloudinaryId: skill.skillLogoCloudinaryId,
    resourceType: "image",
  }))
}
