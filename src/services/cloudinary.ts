import { apiUrl } from "@/lib/apiUrl"
import { OverWriteFileToCloudinaryApiType } from "@/types/cloudinaryData"

export async function uploadFileToCloudinaryApi(
  base64File: string,
  params: { folder?: string; resource_type?: "image" | "video" } = {}
) {
  const res = await fetch(apiUrl("/api/cloudinary/file-upload"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      base64File: base64File,
      params: {
        folder: "nextjs_uploads",
        resource_type: "image",
        ...params,
      },
    }),
  })
  if (!res.ok) {
    throw new Error("Failed to upload file to Cloudinary")
  }

  return res.json()
}

export async function OverWriteFileToCloudinaryApi({
  base64File,
  bio_picture_cloudinary_id,
  resume_pdf_cloudinary_id,
}: OverWriteFileToCloudinaryApiType) {
  const public_id = bio_picture_cloudinary_id
    ? bio_picture_cloudinary_id
    : resume_pdf_cloudinary_id
  const res = await fetch(apiUrl("/api/cloudinary/file-upload"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      base64File: base64File,
      params: {
        public_id: public_id,
        overwrite: true,
        invalidate: true,
      },
    }),
  })
  if (!res.ok) {
    throw new Error("Failed to replace file on Cloudinary")
  }

  return res.json()
}
