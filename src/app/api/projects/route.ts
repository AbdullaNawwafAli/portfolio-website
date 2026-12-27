import { FEATURED_LIMIT_MESSAGE } from "@/features/Projects/constants/featured"
import {
  createProjectApiSchema,
  updateProjectApiSchema,
} from "@/features/Projects/schemas/projectApiSchema"
import {
  createProjectDb,
  deleteProjectDb,
  FeaturedLimitError,
  getProjectsDb,
  updateProjectDb,
} from "@/features/Projects/server/queries/projects"
import { deleteCloudinaryFiles } from "@/server/cloudinary/deleteCloudinaryFiles"
import { deleteByIdSchema } from "@/schemas/apiSchemas"
import { parseBody } from "@/server/api/parseBody"
import { requireAdmin } from "@/server/api/requireAdmin"
import { NextResponse } from "next/server"

const featuredLimitReached = () =>
  NextResponse.json({ message: FEATURED_LIMIT_MESSAGE }, { status: 409 })

export async function GET() {
  try {
    return NextResponse.json(await getProjectsDb())
  } catch {
    return NextResponse.json(
      { message: "Error fetching projects" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, createProjectApiSchema)
  if (invalid) return invalid

  try {
    const created = await createProjectDb(data)

    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    if (error instanceof FeaturedLimitError) return featuredLimitReached()

    return NextResponse.json(
      { message: "Error creating project" },
      { status: 500 }
    )
  }
}

export async function PUT(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, updateProjectApiSchema)
  if (invalid) return invalid

  try {
    const updated = await updateProjectDb(data)
    if (!updated) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }
    await deleteCloudinaryFiles(updated.removedFiles)

    return NextResponse.json({ message: "Updated project successfully" })
  } catch (error) {
    if (error instanceof FeaturedLimitError) return featuredLimitReached()

    return NextResponse.json(
      { message: "Error updating project" },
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
    const deleted = await deleteProjectDb(data)
    if (!deleted) {
      return NextResponse.json({ message: "Not found" }, { status: 404 })
    }
    await deleteCloudinaryFiles(deleted.removedFiles)

    return NextResponse.json({ message: "Deleted project successfully" })
  } catch {
    return NextResponse.json(
      { message: "Error deleting project" },
      { status: 500 }
    )
  }
}
