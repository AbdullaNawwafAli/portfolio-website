import ProjectTags from "@/features/Projects/components/ProjectTags"
import { ProjectData } from "@/features/Projects/types/projectData"
import { formatDateRange } from "@/utils/dateUtils"
import Link from "next/link"
import ProjectCover from "./ProjectCover"

/** A project with a large picture */
const ProjectCard = ({ data }: { data: ProjectData }) => (
  <article className="project-card group">
    <div className="project-card-cover">
      <ProjectCover project={data} sizes="(min-width: 768px) 60vw, 100vw" />
    </div>
    <div className="flex flex-col gap-1">
      <h3 className="project-card-title">
        {/* The after element makes the whole card clickable */}
        <Link
          href={`/projects/${data.id}`}
          className="after:absolute after:inset-0"
        >
          {data.name}
        </Link>
      </h3>
      <p className="project-card-meta">
        {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
      </p>
    </div>
    <ProjectTags tags={data.tags} />
  </article>
)

export default ProjectCard
