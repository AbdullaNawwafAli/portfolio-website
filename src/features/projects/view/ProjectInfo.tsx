"use client"
import ProjectTags from "@/features/projects/components/ProjectTags"
import { createProjectByIdQueryOption } from "@/features/projects/api"
import { Button } from "@/ui/shadcn/button"
import { useQuery } from "@tanstack/react-query"
import { CodeXml, ExternalLink } from "lucide-react"

interface ProjectInfoProps {
  projectId: string
}

/** The links, description and Tags of a Project. */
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
      {(data.liveUrl || data.sourceUrl) && (
        <div className="project-view-links">
          {data.liveUrl && (
            <Button asChild className="bio-action project-live-link">
              <a href={data.liveUrl} target="_blank" rel="noreferrer">
                <ExternalLink /> Live site
              </a>
            </Button>
          )}
          {data.sourceUrl && (
            <Button asChild variant="outline" className="bio-action">
              <a href={data.sourceUrl} target="_blank" rel="noreferrer">
                <CodeXml /> Source code
              </a>
            </Button>
          )}
        </div>
      )}
      <p className="project-view-description">{data.description}</p>
      <ProjectTags tags={data.tags} />
    </div>
  )
}

export default ProjectInfo
