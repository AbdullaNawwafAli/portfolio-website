"use client"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/shadcn/empty"
import { Skeleton } from "@/ui/shadcn/skeleton"
import { useQuery } from "@tanstack/react-query"
import { Folder } from "lucide-react"
import ProjectCard from "../features/ProjectCard/ProjectCard"
import ProjectRow from "../features/ProjectCard/ProjectRow"
import createProjectsQueryOptions from "../hooks/createProjectsQueryOptions"
import { splitFeatured } from "../utils/featuredProjects"
import ProjectsLoadError from "./ProjectsLoadError"

const ProjectCards = () => {
  const { data, isPending, isError, isFetching, refetch } = useQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  if (isPending) {
    return (
      <div className="projects-grid">
        {[...Array(4).keys()].map((key) => (
          <div className="project-card" key={key}>
            <Skeleton className="project-card-cover" />
            <Skeleton className="h-7 w-3/5" />
            <Skeleton className="h-5 w-2/5" />
          </div>
        ))}
      </div>
    )
  }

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

  // With only one kind of project, there is nothing to tell apart
  if (!featured.length || !others.length) {
    return (
      <div className="projects-grid">
        {data.map((project) => (
          <ProjectCard data={project} key={project.id} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-16">
      <section className="flex flex-col gap-6" aria-labelledby="featured">
        <h2 id="featured" className="projects-heading">
          Featured
        </h2>
        <div className="projects-grid">
          {featured.map((project) => (
            <ProjectCard data={project} key={project.id} />
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-6" aria-labelledby="more-projects">
        <h2 id="more-projects" className="projects-heading">
          More projects
        </h2>
        <div className="flex flex-col">
          {others.map((project) => (
            <ProjectRow data={project} key={project.id} />
          ))}
        </div>
      </section>
    </div>
  )
}

export default ProjectCards
