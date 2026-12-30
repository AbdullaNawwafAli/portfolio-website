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
import ProjectCard from "./ProjectCard"
import type { ProjectData } from "@/features/projects/types"
import { createProjectsQueryOptions } from "@/features/projects/api"
import { splitFeatured } from "@/features/projects/utils/featuredProjects"
import ProjectCardsSkeleton from "./ProjectCardsSkeleton"
import ProjectSection from "./ProjectSection"
import ProjectsLoadError from "./ProjectsLoadError"

/** Every Project for Visitors, the featured ones first. */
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
          <ProjectGrid projects={others} firstNumber={featured.length + 1} />
        </ProjectSection>
      )}
    </div>
  )
}

interface ProjectGridProps {
  projects: ProjectData[]
  /** The first card's number, when it carries on from another grid */
  firstNumber?: number
}

/** A grid of numbered project cards. */
const ProjectGrid = ({ projects, firstNumber = 1 }: ProjectGridProps) => (
  <div className="projects-grid">
    {projects.map((project, index) => (
      <ProjectCard
        data={project}
        number={firstNumber + index}
        key={project.id}
      />
    ))}
  </div>
)

export default ProjectCards
