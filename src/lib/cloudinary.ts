import { convertToBase64 } from "@/utils/fileUtils"
import { requestJson } from "./requestJson"

const UPLOAD_PATH = "/api/cloudinary/file-upload"
const videoBaseUrl = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/video/upload`

/** Uploads a new file and returns its Cloudinary id. */
export const uploadFile = async (
  file: File,
  resourceType: "image" | "video" = "image"
) => {
  const { publicId } = await requestJson<{ publicId: string }>(UPLOAD_PATH, {
    method: "POST",
    body: {
      base64File: await convertToBase64(file),
      params: { folder: "nextjs_uploads", resource_type: resourceType },
    },
    failure: "Failed to upload file to Cloudinary",
  })
  return publicId
}

/** Puts another file in the place of an uploaded one, which keeps its id. */
export const replaceFile = async (cloudinaryId: string, file: File) =>
  requestJson(UPLOAD_PATH, {
    method: "POST",
    body: {
      base64File: await convertToBase64(file),
      params: { public_id: cloudinaryId, overwrite: true, invalidate: true },
    },
    failure: "Failed to replace file on Cloudinary",
  })

/** The address of a video, in the best format and quality for the browser. */
export const getVideoUrl = (cloudinaryId: string) =>
  `${videoBaseUrl}/f_auto:video,q_auto/${cloudinaryId}`

/** A still from the start of a video, used as its cover image. */
export const getVideoPosterUrl = (cloudinaryId: string) =>
  `${videoBaseUrl}/so_0/${cloudinaryId}.jpg`
