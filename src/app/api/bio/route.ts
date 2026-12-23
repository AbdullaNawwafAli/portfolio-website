import { requireAdmin } from "@/server/api/requireAdmin"
import {
  createBioDb,
  getBioDb,
  updateBioDb,
} from "@/features/Hero/server/queries/bio"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const bio = await getBioDb()
    if (!bio) {
      return NextResponse.json(null, { status: 200 })
    }
    return NextResponse.json(bio)
  } catch (error) {
    return NextResponse.json({ message: "Error fetching bio" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const body = await request.json()

  try {
    const { createBioData } = body
    const result = await createBioDb(createBioData)

    return NextResponse.json({ message: "Bio created successfully" })
  } catch (error) {
    return NextResponse.json({ message: "Error creating bio" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  try {
    const body = await request.json()
    const { id, updatedData } = body
    if (!id || !updatedData) {
      return NextResponse.json({
        message: "Missing id or updatedData in request",
      })
    }

    const updateItem = await updateBioDb({ id, updatedData })

    return NextResponse.json({
      message: "Bio updated successfully",
      item: updateItem,
    })
  } catch (error) {
    return NextResponse.json({ message: "Error updating bio" }, { status: 500 })
  }
}
