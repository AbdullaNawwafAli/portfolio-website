"use client"
import { CldImage } from "next-cloudinary"

interface CloudinaryImageProps {
  src: string
  alt: string
  width: number
  height: number
  className?: string
  sizes?: string
  preload?: boolean
}

/** An image from Cloudinary, for use in server components too. */
const CloudinaryImage = ({
  src,
  alt,
  width,
  height,
  className,
  sizes,
  preload,
}: CloudinaryImageProps) => {
  return (
    <CldImage
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      sizes={sizes}
      preload={preload}
    />
  )
}

export default CloudinaryImage
