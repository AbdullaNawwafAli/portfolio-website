import { requireAdmin } from "@/server/api/requireAdmin"
import {
  createSkillsDb,
  deleteSkillsDb,
  getSkillsDb,
} from "@/features/Hero/features/SkillSheet/server/queries/skills"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const skills = await getSkillsDb()
    if (!skills) {
      return NextResponse.json(null, { status: 200 })
    }
    return NextResponse.json(skills)
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching skills" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  try {
    const body = await req.json()

    const created = await createSkillsDb({
      skill_type_name: body.skill_type_name,
      skills: body.skills,
    })

    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { message: "Error creating skills" },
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

    const deleted = await deleteSkillsDb({ id })

    return NextResponse.json({
      message: "skills entry deleted successfully",
      item: deleted,
    })
  } catch (error) {
    return NextResponse.json(
      { message: "Error deleting skills" },
      { status: 500 }
    )
  }
}
