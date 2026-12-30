const videoBaseUrl = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/video/upload`

/** The address of a video, in the best format and quality for the browser. */
export const getVideoUrl = (cloudinaryId: string) =>
  `${videoBaseUrl}/f_auto:video,q_auto/${cloudinaryId}`

/** A still from the start of a video, used as its cover image. */
export const getVideoPosterUrl = (cloudinaryId: string) =>
  `${videoBaseUrl}/so_0/${cloudinaryId}.jpg`
