import { requestJson } from "@/lib/requestJson"
import type { overwriteFileToCloudinaryDto } from "@/types/cloudinaryData"

const PATH = "/api/cloudinary/file-upload"

/** Uploads a new file and returns the id it got. */
export const uploadFileToCloudinaryApi = (
  base64File: string,
  params: { folder?: string; resource_type?: "image" | "video" } = {}
) =>
  requestJson<{ publicId: string }>(PATH, {
    method: "POST",
    body: {
      base64File,
      params: { folder: "nextjs_uploads", resource_type: "image", ...params },
    },
    failure: "Failed to upload file to Cloudinary",
  })

/** Replaces the hero photo or the resume, which keeps its id. */
export const overwriteFileToCloudinaryApi = ({
  base64File,
  bioPictureCloudinaryId,
  resumePdfCloudinaryId,
}: overwriteFileToCloudinaryDto) =>
  requestJson<{ publicId: string }>(PATH, {
    method: "POST",
    body: {
      base64File,
      params: {
        public_id: bioPictureCloudinaryId || resumePdfCloudinaryId,
        overwrite: true,
        invalidate: true,
      },
    },
    failure: "Failed to replace file on Cloudinary",
  })
