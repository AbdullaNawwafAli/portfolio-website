import type { ProjectData } from "@/features/projects/types"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import { formatDateRange } from "@/utils/dateUtils"
import type { ReactNode } from "react"

interface ProjectHeadingProps {
  project: Pick<ProjectData, "name" | "startDate" | "finishDate">
  /** On the right, level with the name */
  actions: ReactNode
}

/** The name and dates at the top of a Project. */
const ProjectHeading = ({ project, actions }: ProjectHeadingProps) => (
  <div className="project-heading">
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
