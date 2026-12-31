"use client"
import ProjectTag from "@/features/projects/components/shared/ProjectTag"
import { projectQuery } from "@/features/projects/data/api"
import type { ProjectTagData } from "@/features/projects/data/schemas"
import { Button } from "@/ui/shadcn/button"
import { useQuery } from "@tanstack/react-query"
import { CodeXml, ExternalLink } from "lucide-react"

interface ProjectInfoProps {
  projectId: string
}

/** The links, description and Tags of a Project. */
const ProjectInfo = ({ projectId }: ProjectInfoProps) => {
  const { data } = useQuery(projectQuery(projectId))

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

/** All the Tags of a Project. */
const ProjectTags = ({ tags }: { tags: ProjectTagData[] }) => {
  if (!tags.length) return null

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag.id} className="max-w-full">
          <ProjectTag tag={tag} />
        </li>
      ))}
    </ul>
  )
}

export default ProjectInfo
