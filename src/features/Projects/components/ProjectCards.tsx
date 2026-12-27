"use client"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/shadcn/empty"
import { useQuery } from "@tanstack/react-query"
import { Folder } from "lucide-react"
import ProjectCard from "../features/ProjectCard/ProjectCard"
import type { ProjectData } from "../types/projectData"
import createProjectsQueryOptions from "../hooks/createProjectsQueryOptions"
import { splitFeatured } from "../utils/featuredProjects"
import ProjectCardsSkeleton from "./ProjectCardsSkeleton"
import ProjectSection from "./ProjectSection"
import ProjectsLoadError from "./ProjectsLoadError"

const ProjectCards = () => {
  const { data, isPending, isError, isFetching, refetch } = useQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  if (isPending) return <ProjectCardsSkeleton />

  if (isError) {
    return <ProjectsLoadError onRetry={refetch} isRetrying={isFetching} />
  }

  if (data.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Folder />
          </EmptyMedia>
          <EmptyTitle>No projects yet</EmptyTitle>
          <EmptyDescription>
            Projects will appear here once they are published.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  const { featured, others } = splitFeatured(data)

  return (
    <div className="project-sections">
      {featured.length > 0 && (
        <ProjectSection id="featured" title="Featured">
          <ProjectGrid projects={featured} />
        </ProjectSection>
      )}
      {others.length > 0 && (
        <ProjectSection
          id="others"
          title={featured.length > 0 ? "More projects" : "All projects"}
        >
          <ProjectGrid projects={others} />
        </ProjectSection>
      )}
    </div>
  )
}

const ProjectGrid = ({ projects }: { projects: ProjectData[] }) => (
  <div className="projects-grid">
    {projects.map((project) => (
      <ProjectCard data={project} key={project.id} />
    ))}
  </div>
)

export default ProjectCards
