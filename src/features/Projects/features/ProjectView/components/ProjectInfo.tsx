"use client"
import ProjectTags from "@/features/Projects/components/ProjectTags"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import { Button } from "@/ui/shadcn/button"
import { formatDateRange } from "@/utils/dateUtils"
import { useQuery } from "@tanstack/react-query"
import { CodeXml, ExternalLink } from "lucide-react"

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
      <p className="project-view-description">{data.description}</p>
      <div className="project-view-details">
        <p className="text-lg text-muted-foreground tabular-nums">
          {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
        </p>
        {(data.liveUrl || data.sourceUrl) && (
          <div className="flex flex-wrap gap-2">
            {data.liveUrl && (
              <Button asChild className="pointer-coarse:h-11">
                <a href={data.liveUrl} target="_blank" rel="noreferrer">
                  <ExternalLink /> Live site
                </a>
              </Button>
            )}
            {data.sourceUrl && (
              <Button asChild variant="outline" className="pointer-coarse:h-11">
                <a href={data.sourceUrl} target="_blank" rel="noreferrer">
                  <CodeXml /> Source code
                </a>
              </Button>
            )}
          </div>
        )}
        <ProjectTags tags={data.tags} />
      </div>
    </div>
  )
}

export default ProjectInfo
