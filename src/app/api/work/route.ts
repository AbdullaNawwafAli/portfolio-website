import { requireAdmin } from "@/server/api/requireAdmin"
import {
  getWorkDb,
  createWorkDb,
  deleteWorkDb,
} from "@/features/Hero/features/WorkSheet/server/queries/work"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const work = await getWorkDb()
    if (!work) {
      return NextResponse.json(null, { status: 200 })
    }
    return NextResponse.json(work)
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching work" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  try {
    const body = await req.json()

    const created = await createWorkDb({
      company_name: body.company_name,
      job_title: body.job_title,
      country: body.country,
      city: body.city,
      startDate: new Date(body.startDate),
      finishDate: body.finishDate ? new Date(body.finishDate) : undefined,
      responsibilities: body.responsibilities,
    })

    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { message: "Error creating work" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  try {
    const body = await req.json()

    const { id } = body
    if (!id) {
      return NextResponse.json({
        message: "Missing id  in request",
      })
    }

    const deleted = await deleteWorkDb({ id })

    return NextResponse.json({
      message: "Work entry deleted successfully",
      item: deleted,
    })
  } catch (error) {
    return NextResponse.json(
      { message: "Error deleting work" },
      { status: 500 }
    )
  }
}
