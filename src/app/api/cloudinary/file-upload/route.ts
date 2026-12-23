import cloudinary from "@/lib/cloudinary"
import { fileUploadApiSchema } from "@/schemas/cloudinaryApiSchema"
import { parseBody } from "@/server/api/parseBody"
import { requireAdmin } from "@/server/api/requireAdmin"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const unauthorized = await requireAdmin()
  if (unauthorized) return unauthorized

  const { data, invalid } = await parseBody(req, fileUploadApiSchema)
  if (invalid) return invalid

  try {
    const result = await cloudinary.uploader.upload(
      data.base64File,
      data.params
    )

    return NextResponse.json({ publicId: result.public_id })
  } catch {
    return NextResponse.json(
      { message: "Error uploading file" },
      { status: 500 }
    )
  }
}
