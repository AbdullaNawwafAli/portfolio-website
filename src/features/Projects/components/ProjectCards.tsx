"use client"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/ui/shadcn/button"
import createProjectsQueryOptions from "../hooks/createProjectsQueryOptions"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/shadcn/empty"
import { Skeleton } from "@/ui/shadcn/skeleton"
import { Folder } from "lucide-react"
import Link from "next/link"
import ProjectCard from "../features/ProjectCard/ProjectCard"

interface ProjectCardsProps {
  admin?: boolean
}

const ProjectCards = ({ admin }: ProjectCardsProps) => {
  const { data, isPending, isError } = useQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  if (isPending) {
    return (
      <div className="projects-grid">
        {[...Array(4).keys()].map((key) => (
          <div className="project-card" key={key}>
            <Skeleton className="project-card-cover" />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return <p>Projects could not be loaded. Please refresh the page.</p>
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
            {admin
              ? "Projects you create will be listed here."
              : "Projects will appear here once they are published."}
          </EmptyDescription>
        </EmptyHeader>
        {admin && (
          <EmptyContent>
            <Button asChild>
              <Link href="/admin-projects/new-project">New Project</Link>
            </Button>
          </EmptyContent>
        )}
      </Empty>
    )
  }

  return (
    <div className="projects-grid">
      {data.map((project) => (
        <ProjectCard data={project} admin={admin} key={project.id} />
      ))}
    </div>
  )
}

export default ProjectCards
