import { eq } from "drizzle-orm"
import { db } from "@/server/db/drizzle"
import { bioTable } from "@/server/db/drizzle/schema/index"
import type { CloudinaryFile } from "@/server/cloudinary"
import { getRemovedFiles } from "@/utils/getRemovedFiles"
import type { BioFileField } from "./bioFields"
import type { createBioDataDto, updateBioDataDto } from "./types"

/** Reads the Bio, or undefined when there is none yet. */
export const getBioDb = () => db.query.bioTable.findFirst()

/**
 * Replaces the text and links of the Bio, and any file that is given. Returns
 * the files that are no longer used, or null when the Bio doesn't exist. The
 * row is locked, so that two saves can't both miss a file they replaced.
 */
export const updateBioDb = ({ id, updatedData }: updateBioDataDto) =>
  db.transaction(async (tx) => {
    const [previous] = await tx
      .select()
      .from(bioTable)
      .where(eq(bioTable.id, id))
      .for("update")
    if (!previous) return null

    const [saved] = await tx
      .update(bioTable)
      .set(updatedData)
      .where(eq(bioTable.id, id))
      .returning()

    return {
      id,
      removedFiles: getRemovedFiles(
        toCloudinaryFiles(previous),
        toCloudinaryFiles(saved)
      ),
    }
  })

/** Adds the Bio and returns its id. */
export const createBioDb = (createBioData: createBioDataDto) =>
  db.insert(bioTable).values(createBioData).returning({ id: bioTable.id })

/** Lists the files of a Bio. Cloudinary stores PDFs as images too. */
function toCloudinaryFiles(
  bio: Record<BioFileField, string>
): CloudinaryFile[] {
  return [bio.bioPictureCloudinaryId, bio.resumePdfCloudinaryId].map(
    (cloudinaryId) => ({ cloudinaryId, resourceType: "image" })
  )
}
