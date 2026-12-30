import { eq } from "drizzle-orm"
import { db } from "@/server/db/drizzle"
import { bioTable } from "@/server/db/drizzle/schema/index"
import { createBioDataDto, updateBioDataDto } from "./types"

/** Reads the Bio, or undefined when there is none yet. */
export async function getBioDb() {
  const bio = await db.query.bioTable.findFirst()
  return bio
}

/**
 * Replaces the text and links of the Bio. Returns an empty list when it doesn't
 * exist.
 */
export async function updateBioDb({ id, updatedData }: updateBioDataDto) {
  const bio = await db
    .update(bioTable)
    .set({
      greeting: updatedData.greeting,
      name: updatedData.name,
      roleIntro: updatedData.roleIntro,
      nameSubtext: updatedData.nameSubtext,
      basedIn: updatedData.basedIn,
      location: updatedData.location,
      openTo: updatedData.openTo,
      positions: updatedData.positions,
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

/** Adds the Bio and returns its id. */
export async function createBioDb(createBioData: createBioDataDto) {
  const bio = await db
    .insert(bioTable)
    .values({
      bioPictureCloudinaryId: createBioData.bioPictureCloudinaryId,
      greeting: createBioData.greeting,
      name: createBioData.name,
      roleIntro: createBioData.roleIntro,
      nameSubtext: createBioData.nameSubtext,
      basedIn: createBioData.basedIn,
      location: createBioData.location,
      openTo: createBioData.openTo,
      positions: createBioData.positions,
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
