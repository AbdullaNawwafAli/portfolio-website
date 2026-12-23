import {
  createBioApiSchema,
  updateBioApiSchema,
} from "@/features/Hero/schemas/bioApiSchema"
import {
  createBioDb,
  getBioDb,
  updateBioDb,
} from "@/features/Hero/server/queries/bio"
import { parseBody } from "@/server/api/parseBody"
import { requireAdmin } from "@/server/api/requireAdmin"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const bio = await getBioDb()
    return NextResponse.json(bio ?? null)
  } catch {
    return NextResponse.json({ message: "Error fetching bio" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, createBioApiSchema)
  if (invalid) return invalid

  try {
    const created = await createBioDb(data.createBioData)

    return NextResponse.json(created, { status: 201 })
  } catch {
    return NextResponse.json({ message: "Error creating bio" }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, updateBioApiSchema)
  if (invalid) return invalid

  try {
    const updated = await updateBioDb(data)
    if (!updated.length) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Updated bio successfully" })
  } catch {
    return NextResponse.json({ message: "Error updating bio" }, { status: 500 })
  }
}
