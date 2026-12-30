import { v2 as cloudinary, type UploadApiOptions } from "cloudinary"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_CLOUD_KEY,
  api_secret: process.env.CLOUDINARY_CLOUD_SECRET,
})

/** Uploads the content of a file and returns the id it got. */
export async function uploadToCloudinary(
  base64File: string,
  params: UploadApiOptions
) {
  const { public_id } = await cloudinary.uploader.upload(base64File, params)
  return public_id
}

export interface CloudinaryFile {
  cloudinaryId: string
  resourceType: "image" | "video"
}

/**
 * Deletes files whose database rows are already gone. A failure only leaves an
 * unused file behind, so it is logged instead of failing the request.
 */
export async function deleteCloudinaryFiles(files: CloudinaryFile[]) {
  const results = await Promise.allSettled(
    files.map(({ cloudinaryId, resourceType }) =>
      cloudinary.uploader.destroy(cloudinaryId, {
        resource_type: resourceType,
        invalidate: true,
      })
    )
  )

  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(
        `Failed to delete Cloudinary file ${files[index].cloudinaryId}`,
        result.reason
      )
    }
  })
}
