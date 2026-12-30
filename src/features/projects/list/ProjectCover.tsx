import ProjectMediaImage from "@/features/projects/ProjectMediaImage"
import type { ProjectData } from "@/features/projects/types"
import { getThumbnail } from "@/features/projects/utils/projectMedia"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/ui/shadcn/empty"
import { Images } from "lucide-react"

interface ProjectCoverProps {
  project: ProjectData
  sizes: string
}

/** The project's thumbnail, filling its frame */
const ProjectCover = ({ project, sizes }: ProjectCoverProps) => {
  const thumbnail = getThumbnail(project.media)

  if (!thumbnail) {
    return (
      <Empty className="h-full">
        <EmptyHeader>
          <EmptyMedia>
            <Images className="size-8 text-muted-foreground" />
          </EmptyMedia>
          <EmptyDescription>No photos yet</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ProjectMediaImage
      item={thumbnail}
      width={1200}
      height={800}
      sizes={sizes}
      className="project-card-image"
    />
  )
}

export default ProjectCover
