import { useCallback } from "react"

interface LocalPhotoProps {
  file: File
  alt: string
}

/** A photo that has been chosen but not uploaded, cropped like the hero's */
const LocalPhoto = ({ file, alt }: LocalPhotoProps) => {
  const showFile = useCallback(
    (img: HTMLImageElement) => {
      const objectUrl = URL.createObjectURL(file)
      img.src = objectUrl
      return () => URL.revokeObjectURL(objectUrl)
    },
    [file]
  )

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a local file has nothing to optimize
    <img ref={showFile} alt={alt} className="hero-image" />
  )
}

export default LocalPhoto
