import {
  createEducationApiSchema,
  updateEducationApiSchema,
} from "@/features/Hero/features/EducationSheet/schemas/educationApiSchema"
import {
  createEducationDb,
  deleteEducationDb,
  getEducationDb,
  updateEducationDb,
} from "@/features/Hero/features/EducationSheet/server/queries/education"
import { deleteByIdSchema } from "@/schemas/apiSchemas"
import { parseBody } from "@/server/api/parseBody"
import { requireAdmin } from "@/server/api/requireAdmin"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    return NextResponse.json(await getEducationDb())
  } catch {
    return NextResponse.json(
      { message: "Error fetching education" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, createEducationApiSchema)
  if (invalid) return invalid

  try {
    const created = await createEducationDb(data)

    return NextResponse.json(created, { status: 201 })
  } catch {
    return NextResponse.json(
      { message: "Error creating education entry" },
      { status: 500 }
    )
  }
}

export async function PUT(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, updateEducationApiSchema)
  if (invalid) return invalid

  try {
    const updated = await updateEducationDb(data)
    if (!updated.length) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Updated education entry successfully",
    })
  } catch {
    return NextResponse.json(
      { message: "Error updating education entry" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, deleteByIdSchema)
  if (invalid) return invalid

  try {
    const deleted = await deleteEducationDb(data)
    if (!deleted.length) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Deleted education entry successfully",
    })
  } catch {
    return NextResponse.json(
      { message: "Error deleting education entry" },
      { status: 500 }
    )
  }
}
