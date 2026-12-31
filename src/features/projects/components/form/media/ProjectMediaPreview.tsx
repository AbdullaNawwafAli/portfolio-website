"use client"
import ProjectMediaImage from "@/features/projects/components/shared/ProjectMediaImage"
import { getVideoPosterUrl, getVideoUrl } from "@/lib/cloudinary"
import { cn } from "@/utils/shadcn"
import { Film, ImageIcon } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import type { ProjectMediaFormItem } from "./ProjectMediaField"

/**
 * One link per file, kept until the Admin leaves the site. It only points at
 * the file on their device, so it takes up no memory.
 */
const fileUrls = new WeakMap<File, string>()

/** Returns a link to a file that hasn't been uploaded yet. */
function getFileUrl(file: File) {
  const url = fileUrls.get(file) ?? URL.createObjectURL(file)
  fileUrls.set(file, url)
  return url
}

interface ProjectMediaPreviewProps {
  item: ProjectMediaFormItem
  /** Fills the frame, with controls for a video, rather than the strip */
  large?: boolean
}

/**
 * Shows a media item in the form, uploaded or not. Some formats can be uploaded
 * but not shown by the browser, and get an icon instead.
 */
const ProjectMediaPreview = ({ item, large }: ProjectMediaPreviewProps) => {
  const [hasFailed, setHasFailed] = useState(false)
  const { file, type, cloudinaryId } = item
  const className = large ? "project-media-item" : "size-full object-cover"
  const alt = large ? item.alt : ""

  if (hasFailed) {
    const Icon = type === "vid" ? Film : ImageIcon
    return (
      <span className="flex size-full min-w-0 items-center justify-center gap-2 px-3 text-sm text-muted-foreground">
        <Icon className="size-5 shrink-0" />
        {large && (
          <span className="truncate">{file?.name ?? "No preview"}</span>
        )}
      </span>
    )
  }

  if (type === "vid" && (large || file)) {
    return (
      <video
        controls={large}
        muted={!large}
        playsInline
        preload={cloudinaryId ? "none" : "metadata"}
        poster={cloudinaryId && getVideoPosterUrl(cloudinaryId)}
        src={
          cloudinaryId ? getVideoUrl(cloudinaryId) : file && getFileUrl(file)
        }
        aria-label={alt || undefined}
        aria-hidden={!large || undefined}
        className={cn(className, !large && "pointer-events-none")}
        onError={() => setHasFailed(true)}
      />
    )
  }

  const size = large
    ? { width: 1500, height: 1000 }
    : { width: 192, height: 128 }

  if (cloudinaryId) {
    return (
      <ProjectMediaImage
        item={{ cloudinaryId, type, alt }}
        sizes={large ? "(min-width: 1024px) 60vw, 100vw" : undefined}
        className={className}
        {...size}
      />
    )
  }

  return (
    file && (
      <Image
        src={getFileUrl(file)}
        alt={alt}
        unoptimized
        className={className}
        onError={() => setHasFailed(true)}
        {...size}
      />
    )
  )
}

export default ProjectMediaPreview
