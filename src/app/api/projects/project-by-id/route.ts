import { getProjectByIdDb } from "@/features/projects/data/db"
import { NextRequest, NextResponse } from "next/server"
import z from "zod"

/** Returns one Project, or null when there is none with this id. */
export async function GET(request: NextRequest) {
  const id = z.uuid().safeParse(request.nextUrl.searchParams.get("id"))
  if (!id.success) return NextResponse.json(null)

  try {
    const project = await getProjectByIdDb(id.data)
    return NextResponse.json(project ?? null)
  } catch {
    return NextResponse.json(
      { message: "Error fetching project" },
      { status: 500 }
    )
  }
}
