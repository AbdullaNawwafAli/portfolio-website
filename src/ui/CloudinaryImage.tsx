"use client"
import { CldImage } from "next-cloudinary"

export interface CloudinaryImageProps {
  src: string
  alt: string
  width: number
  height: number
  className?: string
  version?: number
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
  version,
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
      version={version}
      sizes={sizes}
      preload={preload}
    />
  )
}

export default CloudinaryImage
