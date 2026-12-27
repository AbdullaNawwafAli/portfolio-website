import ProjectTags from "@/features/Projects/components/ProjectTags"
import { ProjectData } from "@/features/Projects/types/projectData"
import { formatDateRange } from "@/utils/dateUtils"
import Link from "next/link"
import type { ReactNode } from "react"
import ProjectCover from "./ProjectCover"

interface ProjectCardProps {
  data: ProjectData
  /** Where the card leads, when that isn't the public page */
  href?: string
  /** Buttons for the Admin, below everything else */
  actions?: ReactNode
}

const ProjectCard = ({
  data,
  href = `/projects/${data.id}`,
  actions,
}: ProjectCardProps) => (
  <article className="project-card group">
    <div className="project-card-cover">
      <ProjectCover
        project={data}
        sizes="(min-width: 1024px) 20vw, (min-width: 768px) 50vw, 100vw"
      />
    </div>
    <div className="project-card-body">
      <div className="flex flex-col gap-1">
        <h3 className="project-card-title">
          {/* The after element makes the whole card clickable */}
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0"
          >
            {data.name}
          </Link>
        </h3>
        <p className="project-card-meta">
          {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
        </p>
      </div>
      <p className="project-card-description">{data.description}</p>
      <ProjectTags tags={data.tags} />
      {actions && <div className="project-card-actions">{actions}</div>}
    </div>
  </article>
)

export default ProjectCard
