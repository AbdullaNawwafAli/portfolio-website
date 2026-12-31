import type { ProjectData } from "@/features/projects/data/schemas"
import { formatDateRange } from "@/utils/dateUtils"
import { romanNumeral } from "@/utils/textUtils"
import Link from "next/link"
import type { ReactNode } from "react"
import ProjectCardTags from "./ProjectCardTags"
import ProjectMediaImage from "@/features/projects/components/shared/ProjectMediaImage"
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

interface ProjectCardProps {
  data: ProjectData
  /** Its place among all the projects, from 1 */
  number: number
  /** Buttons for the Admin, below everything else */
  actions?: ReactNode
}

/**
 * A Project in a list. The after element of its link makes the whole card
 * clickable.
 */
const ProjectCard = ({ data, number, actions }: ProjectCardProps) => (
  <article className="project-card">
    <div className="project-card-content">
      <div className="project-card-heading">
        <span className="project-card-number" aria-hidden="true">
          {romanNumeral(number)}
        </span>
        <h3 className="project-card-title">
          <Link href={`/projects/${data.id}`} className="project-card-link">
            {data.name}
          </Link>
        </h3>
      </div>
      <div className="project-card-cover">
        <ProjectCover
          project={data}
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
        />
      </div>
      <div className="project-card-body">
        <div className="project-card-details">
          <ProjectCardTags tags={data.tags} />
          <p className="project-card-meta">
            {formatDateRange(data.startDate, data.finishDate)}
          </p>
        </div>
        {actions && <div className="project-card-actions">{actions}</div>}
      </div>
    </div>
  </article>
)

export default ProjectCard
