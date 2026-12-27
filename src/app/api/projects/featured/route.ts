import { updateFeaturedApiSchema } from "@/features/Projects/schemas/projectApiSchema"
import { updateFeaturedDb } from "@/features/Projects/server/queries/projects"
import { parseBody } from "@/server/api/parseBody"
import { requireAdmin } from "@/server/api/requireAdmin"
import { NextResponse } from "next/server"

export async function PUT(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, updateFeaturedApiSchema)
  if (invalid) return invalid

  try {
    const updated = await updateFeaturedDb(data)
    if (!updated) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }

    return NextResponse.json(updated)
  } catch {
    return NextResponse.json(
      { message: "Error updating featured projects" },
      { status: 500 }
    )
  }
}
