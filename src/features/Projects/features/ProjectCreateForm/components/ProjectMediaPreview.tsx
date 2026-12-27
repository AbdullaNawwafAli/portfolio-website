"use client"
import ProjectMediaImage from "@/features/Projects/components/ProjectMediaImage"
import { convertToBase64 } from "@/utils/fileUtils"
import { Film, ImageIcon } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import type { ProjectMediaFormItem } from "./ProjectMediaField"

const ProjectMediaPreview = ({ item }: { item: ProjectMediaFormItem }) => {
  const [preview, setPreview] = useState<string>()
  const { file, type, cloudinaryId } = item

  useEffect(() => {
    if (!file || type !== "img") return
    let cancelled = false
    convertToBase64(file).then(
      (url) => {
        if (!cancelled) setPreview(url)
      },
      // Without a preview the icon stays, and saving still works
      () => {}
    )
    return () => {
      cancelled = true
    }
  }, [file, type])

  return (
    <div className="media-item-preview">
      {cloudinaryId ? (
        <ProjectMediaImage
          item={{ cloudinaryId, type, alt: "" }}
          width={384}
          height={256}
        />
      ) : preview ? (
        <Image src={preview} alt="" width={384} height={256} unoptimized />
      ) : type === "vid" ? (
        <span className="flex max-w-full items-center gap-2 px-3 text-sm">
          <Film className="size-4 shrink-0" />
          <span className="truncate">{file?.name}</span>
        </span>
      ) : (
        <ImageIcon className="size-5" />
      )}
    </div>
  )
}

export default ProjectMediaPreview
