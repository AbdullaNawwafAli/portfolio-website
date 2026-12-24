import { desc, eq } from "drizzle-orm"
import { db } from "@/server/db/drizzle"
import { educationTable } from "@/server/db/drizzle/schema"
import {
  createEducationDataDto,
  deleteEducationDataDto,
  updateEducationDataDto,
} from "@/features/Hero/features/EducationSheet/types/educationData"

export async function getEducationDb() {
  const education = await db.query.educationTable.findMany({
    // Most recent first. Postgres puts Ongoing entries, which have no finish
    // date, before the rest
    orderBy: [desc(educationTable.finishDate), desc(educationTable.startDate)],
  })
  return education
}

export async function updateEducationDb({
  id,
  updatedData,
}: updateEducationDataDto) {
  const education = await db
    .update(educationTable)
    .set({
      institute: updatedData.institute,
      city: updatedData.city,
      country: updatedData.country,
      study: updatedData.study,
      startDate: updatedData.startDate,
      finishDate: updatedData.finishDate,
    })
    .where(eq(educationTable.id, id))
    .returning({ id: educationTable.id })

  return education
}

export async function createEducationDb(
  createEducationData: createEducationDataDto
) {
  const education = await db
    .insert(educationTable)
    .values({
      institute: createEducationData.institute,
      city: createEducationData.city,
      country: createEducationData.country,
      study: createEducationData.study,
      startDate: createEducationData.startDate,
      finishDate: createEducationData.finishDate,
    })
    .returning({ id: educationTable.id })
  return education
}

export async function deleteEducationDb({ id }: deleteEducationDataDto) {
  const education = await db
    .delete(educationTable)
    .where(eq(educationTable.id, id))
    .returning({ id: educationTable.id })

  return education
}
