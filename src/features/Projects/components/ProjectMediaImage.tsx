import type { ProjectMediaData } from "@/features/Projects/types/projectData"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { getVideoPosterUrl } from "@/utils/cloudinaryUrls"
import Image from "next/image"

interface ProjectMediaImageProps {
  item: Pick<ProjectMediaData, "cloudinaryId" | "type" | "alt">
  /** Replaces the item's own alt text, such as "" next to its name */
  alt?: string
  width: number
  height: number
  sizes?: string
  className?: string
  preload?: boolean
}

/** A still picture of an image or video */
const ProjectMediaImage = ({
  item,
  alt = item.alt,
  ...props
}: ProjectMediaImageProps) =>
  item.type === "vid" ? (
    <Image src={getVideoPosterUrl(item.cloudinaryId)} alt={alt} {...props} />
  ) : (
    <CloudinaryImage src={item.cloudinaryId} alt={alt} {...props} />
  )

export default ProjectMediaImage
