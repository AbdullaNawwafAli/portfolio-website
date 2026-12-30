import { eq } from "drizzle-orm"
import { db } from "@/server/db/drizzle"
import { bioTable } from "@/server/db/drizzle/schema/index"
import type { createBioDataDto, updateBioDataDto } from "./types"

/** Reads the Bio, or undefined when there is none yet. */
export const getBioDb = () => db.query.bioTable.findFirst()

/**
 * Replaces the text and links of the Bio. Returns an empty list when it doesn't
 * exist.
 */
export const updateBioDb = ({ id, updatedData }: updateBioDataDto) =>
  db
    .update(bioTable)
    .set(updatedData)
    .where(eq(bioTable.id, id))
    .returning({ id: bioTable.id })

/** Adds the Bio and returns its id. */
export const createBioDb = (createBioData: createBioDataDto) =>
  db.insert(bioTable).values(createBioData).returning({ id: bioTable.id })
