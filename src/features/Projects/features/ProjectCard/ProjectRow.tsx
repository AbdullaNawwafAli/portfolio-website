import ProjectTags from "@/features/Projects/components/ProjectTags"
import { ProjectData } from "@/features/Projects/types/projectData"
import { formatDateRange } from "@/utils/dateUtils"
import Link from "next/link"
import ProjectCover from "./ProjectCover"

/** A project with a small picture, for the ones that aren't featured */
const ProjectRow = ({ data }: { data: ProjectData }) => (
  <article className="project-row group">
    <div className="project-row-cover">
      <ProjectCover project={data} sizes="(min-width: 768px) 30vw, 100vw" />
    </div>
    <div className="project-row-info">
      <div className="flex flex-col gap-1">
        <h3 className="project-card-title">
          {/* The after element makes the whole row clickable */}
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
      <p className="line-clamp-2 max-w-prose text-pretty">{data.description}</p>
      <ProjectTags tags={data.tags} />
    </div>
  </article>
)

export default ProjectRow
