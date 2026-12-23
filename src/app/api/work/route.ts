import {
  createWorkApiSchema,
  updateWorkApiSchema,
} from "@/features/Hero/features/WorkSheet/schemas/workApiSchema"
import {
  createWorkDb,
  deleteWorkDb,
  getWorkDb,
  updateWorkDb,
} from "@/features/Hero/features/WorkSheet/server/queries/work"
import { deleteByIdSchema } from "@/schemas/apiSchemas"
import { parseBody } from "@/server/api/parseBody"
import { requireAdmin } from "@/server/api/requireAdmin"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    return NextResponse.json(await getWorkDb())
  } catch {
    return NextResponse.json(
      { message: "Error fetching work" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, createWorkApiSchema)
  if (invalid) return invalid

  try {
    const created = await createWorkDb(data)

    return NextResponse.json(created, { status: 201 })
  } catch {
    return NextResponse.json(
      { message: "Error creating work entry" },
      { status: 500 }
    )
  }
}

export async function PUT(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, updateWorkApiSchema)
  if (invalid) return invalid

  try {
    const updated = await updateWorkDb(data)
    if (!updated.length) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Updated work entry successfully" })
  } catch {
    return NextResponse.json(
      { message: "Error updating work entry" },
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
    const deleted = await deleteWorkDb(data)
    if (!deleted.length) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Deleted work entry successfully" })
  } catch {
    return NextResponse.json(
      { message: "Error deleting work entry" },
      { status: 500 }
    )
  }
}
