import { updateFeaturedDb } from "@/features/projects/db"
import { updateFeaturedApiSchema } from "@/features/projects/schemas"
import { adminRoute, notFoundResponse } from "@/server/api/routes"
import { NextResponse } from "next/server"

/** Sets which Projects are featured, and in what order. */
export const PUT = adminRoute({
  schema: updateFeaturedApiSchema,
  failure: "Error updating featured projects",
  handle: async (data) => {
    const updated = await updateFeaturedDb(data)
    if (!updated) return notFoundResponse()

    return NextResponse.json(updated)
  },
})
