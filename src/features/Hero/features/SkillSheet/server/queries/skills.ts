import {
  createSkillGroupDataDto,
  deleteSkillGroupDataDto,
  updateSkillGroupDataDto,
} from "@/features/Hero/features/SkillSheet/types/skills"
import { db } from "@/server/db/drizzle"
import {
  educationTable,
  skillInfoTable,
  skillTypeTable,
} from "@/server/db/drizzle/schema"
import { create } from "domain"
import { eq } from "drizzle-orm"

export async function getSkillsDb() {
  const skills = await db.query.skillTypeTable.findMany({
    columns: { id: true, skillGroupName: true },
    with: {
      skills: {
        columns: {
          id: true,
          skillGroupId: true,
          skillName: true,
          skillLogoCloudinaryId: true,
        },
      },
    },
  })
  return skills
}

export async function updateSkillsDb({
  id,
  updatedData,
}: updateSkillGroupDataDto) {
  //TODO: when implementing update functionality
  //   const skills = await db
  //     .update(educationTable)
  //     .set({
  //       institute: updatedData.institute,
  //       startDate: updatedData.startDate,
  //       finishDate: updatedData.finishDate,
  //     })
  //     .where(eq(educationTable.id, id))
  //   return skills
}

export async function createSkillsDb(
  createSkillsData: createSkillGroupDataDto
) {
  const skills = await db
    .insert(skillTypeTable)
    .values({
      skillGroupName: createSkillsData.skillGroupName,
    })
    .returning()

  createSkillsData.skills.map(async (skill) => {
    await db.insert(skillInfoTable).values({
      skillName: skill.skillName,
      skillLogoCloudinaryId: skill.skillLogoCloudinaryId,
      skillGroupId: skills[0].id,
    })
  })

  return skills
}

export async function deleteSkillsDb({ id }: deleteSkillGroupDataDto) {
  const skills = await db
    .delete(skillTypeTable)
    .where(eq(skillTypeTable.id, id))

  return skills
}
