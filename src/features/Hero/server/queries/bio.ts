import { eq } from "drizzle-orm"
import { db } from "@/server/db/drizzle"
import { bioTable } from "@/server/db/drizzle/schema"
import {
  createBioDataDto,
  updateBioDataDto,
} from "@/features/Hero/types/bioData"

export async function getBioDb() {
  const bio = await db.query.bioTable.findFirst()
  return bio
}

export async function updateBioDb({ id, updatedData }: updateBioDataDto) {
  const bio = await db
    .update(bioTable)
    .set({
      name: updatedData.name,
      nameSubtext: updatedData.nameSubtext,
      heroDescription: updatedData.heroDescription,
      email: updatedData.email,
      instagramUrl: updatedData.instagramUrl,
      linkedInUrl: updatedData.linkedInUrl,
      githubUrl: updatedData.githubUrl,
    })
    .where(eq(bioTable.id, id))
    .returning({ id: bioTable.id })

  return bio
}

export async function createBioDb(createBioData: createBioDataDto) {
  const bio = await db
    .insert(bioTable)
    .values({
      bioPictureCloudinaryId: createBioData.bioPictureCloudinaryId,
      name: createBioData.name,
      nameSubtext: createBioData.nameSubtext,
      heroDescription: createBioData.heroDescription,
      email: createBioData.email,
      resumePdfCloudinaryId: createBioData.resumePdfCloudinaryId,
      instagramUrl: createBioData.instagramUrl,
      linkedInUrl: createBioData.linkedInUrl,
      githubUrl: createBioData.githubUrl,
    })
    .returning({ id: bioTable.id })
  return bio
}
