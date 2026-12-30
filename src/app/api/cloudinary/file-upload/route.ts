import { fileUploadApiSchema } from "@/schemas/cloudinaryApiSchema"
import { adminRoute } from "@/server/api/routes"
import { uploadToCloudinary } from "@/server/cloudinary"
import { NextResponse } from "next/server"

/** Uploads a file to Cloudinary, or replaces one that is already there. */
export const POST = adminRoute({
  schema: fileUploadApiSchema,
  failure: "Error uploading file",
  handle: async ({ base64File, params }) =>
    NextResponse.json({
      publicId: await uploadToCloudinary(base64File, params),
    }),
})
