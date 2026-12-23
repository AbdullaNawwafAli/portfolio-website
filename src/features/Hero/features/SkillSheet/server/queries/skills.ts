import {
  createSkillGroupDataDto,
  deleteSkillGroupDataDto,
  updateSkillGroupDataDto,
} from "@/features/Hero/features/SkillSheet/types/skills"
import { CloudinaryFile } from "@/server/cloudinary/deleteCloudinaryFiles"
import { db } from "@/server/db/drizzle"
import { skillInfoTable, skillTypeTable } from "@/server/db/drizzle/schema"
import { getRemovedFiles } from "@/utils/getRemovedFiles"
import { asc, eq } from "drizzle-orm"

export async function getSkillsDb() {
  const skillGroups = await db.query.skillTypeTable.findMany({
    orderBy: asc(skillTypeTable.skillGroupName),
    with: { skills: true },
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
      createSkillGroupData.skills.map((skill) => ({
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

    const previous = await tx
      .delete(skillInfoTable)
      .where(eq(skillInfoTable.skillGroupId, id))
      .returning()

    await tx.insert(skillInfoTable).values(
      updatedData.skills.map((skill) => ({
        skillName: skill.skillName,
        skillLogoCloudinaryId: skill.skillLogoCloudinaryId,
        skillGroupId: id,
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
