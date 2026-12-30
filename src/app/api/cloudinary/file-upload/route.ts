import cloudinary from "@/lib/cloudinary"
import { fileUploadApiSchema } from "@/schemas/cloudinaryApiSchema"
import { adminRoute } from "@/server/api/routes"
import { NextResponse } from "next/server"

/** Uploads a file to Cloudinary, or replaces one that is already there. */
export const POST = adminRoute({
  schema: fileUploadApiSchema,
  failure: "Error uploading file",
  handle: async ({ base64File, params }) => {
    const result = await cloudinary.uploader.upload(base64File, params)

    return NextResponse.json({ publicId: result.public_id })
  },
})
