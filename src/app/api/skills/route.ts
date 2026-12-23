import {
  createSkillGroupApiSchema,
  updateSkillGroupApiSchema,
} from "@/features/Hero/features/SkillSheet/schemas/skillsApiSchema"
import {
  createSkillsDb,
  deleteSkillsDb,
  getSkillsDb,
  updateSkillsDb,
} from "@/features/Hero/features/SkillSheet/server/queries/skills"
import { deleteCloudinaryFiles } from "@/server/cloudinary/deleteCloudinaryFiles"
import { deleteByIdSchema } from "@/schemas/apiSchemas"
import { parseBody } from "@/server/api/parseBody"
import { requireAdmin } from "@/server/api/requireAdmin"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    return NextResponse.json(await getSkillsDb())
  } catch {
    return NextResponse.json(
      { message: "Error fetching skills" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, createSkillGroupApiSchema)
  if (invalid) return invalid

  try {
    const created = await createSkillsDb(data)

    return NextResponse.json(created, { status: 201 })
  } catch {
    return NextResponse.json(
      { message: "Error creating skill group" },
      { status: 500 }
    )
  }
}

export async function PUT(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, updateSkillGroupApiSchema)
  if (invalid) return invalid

  try {
    const updated = await updateSkillsDb(data)
    if (!updated) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }
    await deleteCloudinaryFiles(updated.removedFiles)

    return NextResponse.json({ message: "Updated skill group successfully" })
  } catch {
    return NextResponse.json(
      { message: "Error updating skill group" },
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
    const deleted = await deleteSkillsDb(data)
    if (!deleted) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }
    await deleteCloudinaryFiles(deleted.removedFiles)

    return NextResponse.json({ message: "Deleted skill group successfully" })
  } catch {
    return NextResponse.json(
      { message: "Error deleting skill group" },
      { status: 500 }
    )
  }
}
