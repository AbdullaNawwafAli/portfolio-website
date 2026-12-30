"use client"
import { projectsQuery } from "@/features/projects/api"
import { MAX_FEATURED_PROJECTS } from "@/features/projects/constants"
import type { ProjectData } from "@/features/projects/types"
import { splitFeatured } from "@/features/projects/utils/featuredProjects"
import LoadError from "@/ui/LoadError"
import { Button } from "@/ui/shadcn/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/shadcn/empty"
import { useQuery } from "@tanstack/react-query"
import { Folder } from "lucide-react"
import Link from "next/link"
import FeatureButtons from "./FeatureButtons"
import ProjectCard from "./ProjectCard"
import ProjectCardsSkeleton from "./ProjectCardsSkeleton"
import ProjectSection from "./ProjectSection"
import useSaveFeatured from "./useSaveFeatured"

interface ProjectListProps {
  /** Adds the buttons to feature Projects, and explains them */
  isAdmin: boolean
}

/** Every Project, the featured ones first. */
const ProjectList = ({ isAdmin }: ProjectListProps) => {
  const { data, isPending, isError, isFetching, refetch } =
    useQuery(projectsQuery)
  const { announcement, saveFeatured } = useSaveFeatured(data)

  if (isPending) return <ProjectCardsSkeleton />

  if (isError) {
    return (
      <LoadError title="Projects" onRetry={refetch} isRetrying={isFetching} />
    )
  }

  if (data.length === 0) return <NoProjects isAdmin={isAdmin} />

  const { featured, others } = splitFeatured(data)
  const featuredIds = featured.map((project) => project.id)

  const renderCards = (projects: ProjectData[], firstNumber: number) => (
    <div className="projects-grid">
      {projects.map((project, index) => (
        <ProjectCard
          key={project.id}
          data={project}
          number={firstNumber + index}
          actions={
            isAdmin && (
              <FeatureButtons
                project={project}
                featuredIds={featuredIds}
                onSave={saveFeatured}
              />
            )
          }
        />
      ))}
    </div>
  )

  return (
    <div className="project-sections">
      {isAdmin && (
        <p className="sr-only" role="status">
          {announcement}
        </p>
      )}
      {(isAdmin || featured.length > 0) && (
        <ProjectSection
          id="featured"
          title={
            isAdmin
              ? `Featured, ${featured.length} of ${MAX_FEATURED_PROJECTS}`
              : "Featured"
          }
          description={isAdmin ? describeFeatured(featured.length) : undefined}
        >
          {featured.length > 0 && renderCards(featured, 1)}
        </ProjectSection>
      )}
      {others.length > 0 && (
        <ProjectSection
          id="others"
          title={
            isAdmin || featured.length > 0 ? "More projects" : "All projects"
          }
          description={isAdmin ? describeOthers(featured.length) : undefined}
        >
          {renderCards(others, featured.length + 1)}
        </ProjectSection>
      )}
    </div>
  )
}

/** Tells the Admin what featuring a Project does. */
const describeFeatured = (count: number) =>
  count > 0
    ? "Shown first, and on the home page, in this order."
    : "Nothing is featured yet. Choose Feature on a project below."

/** Tells the Admin how the other Projects are ordered, or why none can be featured. */
const describeOthers = (featuredCount: number) =>
  featuredCount >= MAX_FEATURED_PROJECTS
    ? `${MAX_FEATURED_PROJECTS} projects are featured. Unfeature one to feature another.`
    : "Ongoing first, then the latest finished."

/** Stands in for the list while there are no Projects. */
const NoProjects = ({ isAdmin }: ProjectListProps) => (
  <Empty>
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <Folder />
      </EmptyMedia>
      <EmptyTitle>No projects yet</EmptyTitle>
      <EmptyDescription>
        {isAdmin
          ? "Projects you create will be listed here."
          : "Projects will appear here once they are published."}
      </EmptyDescription>
    </EmptyHeader>
    {isAdmin && (
      <EmptyContent>
        <Button asChild>
          <Link href="/projects/new">New Project</Link>
        </Button>
      </EmptyContent>
    )}
  </Empty>
)

export default ProjectList
