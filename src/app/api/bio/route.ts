import { createBioDb, getBioDb, updateBioDb } from "@/features/hero/data/db"
import {
  createBioApiSchema,
  updateBioApiSchema,
} from "@/features/hero/data/schemas"
import { answerChange } from "@/server/api/crudRoutes"
import { adminRoute, publicRoute } from "@/server/api/routes"
import { NextResponse } from "next/server"

/** Returns the Bio, or null when there is none yet. */
export const GET = publicRoute({
  load: async () => (await getBioDb()) ?? null,
  failure: "Error fetching bio",
})

/** Creates the Bio. */
export const POST = adminRoute({
  schema: createBioApiSchema,
  failure: "Error creating bio",
  handle: async ({ createBioData }) =>
    NextResponse.json(await createBioDb(createBioData), { status: 201 }),
})

/** Replaces the text and links of the Bio, and any file that is given. */
export const PUT = adminRoute({
  schema: updateBioApiSchema,
  failure: "Error updating bio",
  handle: (change) => answerChange(updateBioDb(change)),
})
