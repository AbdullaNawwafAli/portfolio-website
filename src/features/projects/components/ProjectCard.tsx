import { ProjectData } from "@/features/projects/types"
import { formatDateRange } from "@/utils/dateUtils"
import { romanNumeral } from "@/utils/romanNumeral"
import Link from "next/link"
import type { ReactNode } from "react"
import ProjectCardTags from "./ProjectCardTags"
import ProjectCover from "./ProjectCover"

interface ProjectCardProps {
  data: ProjectData
  /** Its place among all the projects, from 1 */
  number: number
  /** Where the card leads, when that isn't the public page */
  href?: string
  /** Buttons for the Admin, below everything else */
  actions?: ReactNode
}

/**
 * A Project in a list. The after element of its link makes the whole card
 * clickable.
 */
const ProjectCard = ({
  data,
  number,
  href = `/projects/${data.id}`,
  actions,
}: ProjectCardProps) => (
  <article className="project-card">
    <div className="project-card-content">
      <div className="project-card-heading">
        <span className="project-card-number" aria-hidden="true">
          {romanNumeral(number)}
        </span>
        <h3 className="project-card-title">
          <Link href={href} className="project-card-link">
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
            {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
          </p>
        </div>
        {actions && <div className="project-card-actions">{actions}</div>}
      </div>
    </div>
  </article>
)

export default ProjectCard
