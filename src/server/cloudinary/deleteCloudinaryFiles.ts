import cloudinary from "@/lib/cloudinary"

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
