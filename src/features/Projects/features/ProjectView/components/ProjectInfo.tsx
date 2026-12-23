"use client"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import { Badge } from "@/ui/shadcn/badge"
import { formatDateRange } from "@/utils/dateUtils"
import { useQuery } from "@tanstack/react-query"

interface ProjectInfoProps {
  projectId: string
}

const ProjectInfo = ({ projectId }: ProjectInfoProps) => {
  const { data } = useQuery(
    createProjectByIdQueryOption(
      { projectId: projectId },
      { staleTime: 1000 * 60 * 5 }
    )
  )

  if (!data) return null

  return (
    <div className="project-view-info">
      <p className="font-semibold text-muted-foreground tabular-nums">
        {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
      </p>
      <p className="text-lg leading-relaxed whitespace-pre-line text-pretty">
        {data.description}
      </p>
      {!!data.tags?.length && (
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {data.tags.map((tag) => (
            <li key={tag.id}>
              <Badge variant="secondary" className="text-sm">
                {tag.text}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ProjectInfo
