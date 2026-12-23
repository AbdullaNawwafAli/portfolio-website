import { requireAdmin } from "@/server/api/requireAdmin"
import cloudinary from "@/lib/cloudinary"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { base64File, params } = await request.json()

  try {
    const result = await cloudinary.uploader.upload(base64File, {
      ...params,
    })

    return NextResponse.json({ publicId: result.public_id })
  } catch {
    return NextResponse.json(
      { message: "Error uploading file" },
      { status: 500 }
    )
  }
}
