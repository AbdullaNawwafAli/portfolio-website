import type { ProjectData } from "@/features/Projects/types/projectData"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import { formatDateRange } from "@/utils/dateUtils"
import type { ReactNode } from "react"

interface ProjectHeadingProps {
  project: Pick<ProjectData, "name" | "startDate" | "finishDate">
  /** A link above the name */
  backLink?: ReactNode
  /** Buttons for the Admin */
  actions?: ReactNode
}

const ProjectHeading = ({
  project,
  backLink,
  actions,
}: ProjectHeadingProps) => (
  <div className="project-heading">
    {backLink}
    <div className="projects-header">
      <PageHeaderTypography className="text-3xl md:text-5xl lg:text-6xl">
        {project.name}
      </PageHeaderTypography>
      {actions}
    </div>
    <p className="project-heading-dates">
      {formatDateRange(project.startDate, project.finishDate, "MMM yyyy")}
    </p>
  </div>
)

export default ProjectHeading
