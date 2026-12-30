import { desc, eq } from "drizzle-orm"
import { db } from "@/server/db/drizzle"
import { educationTable } from "@/server/db/drizzle/schema/index"
import {
  createEducationDataDto,
  deleteEducationDataDto,
  updateEducationDataDto,
} from "./types"

/**
 * Reads every Education Entry, most recent first. Postgres puts Ongoing
 * entries, which have no finish date, before the rest.
 */
export async function getEducationDb() {
  const education = await db.query.educationTable.findMany({
    orderBy: [desc(educationTable.finishDate), desc(educationTable.startDate)],
  })
  return education
}

/** Replaces an Education Entry. Returns an empty list when it doesn't exist. */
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

/** Adds an Education Entry and returns its id. */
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

/** Deletes an Education Entry. Returns an empty list when it doesn't exist. */
export async function deleteEducationDb({ id }: deleteEducationDataDto) {
  const education = await db
    .delete(educationTable)
    .where(eq(educationTable.id, id))
    .returning({ id: educationTable.id })

  return education
}
