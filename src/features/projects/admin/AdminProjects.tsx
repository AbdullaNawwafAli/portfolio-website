"use client"
import ProjectCardsSkeleton from "@/features/projects/components/ProjectCardsSkeleton"
import ProjectSection from "@/features/projects/components/ProjectSection"
import ProjectsLoadError from "@/features/projects/components/ProjectsLoadError"
import { MAX_FEATURED_PROJECTS } from "@/features/projects/constants"
import ProjectCard from "@/features/projects/components/ProjectCard"
import { createProjectsQueryOptions } from "@/features/projects/api"
import type { ProjectData } from "@/features/projects/types"
import { splitFeatured } from "@/features/projects/utils/featuredProjects"
import MoveButtons, { focusMoveButton } from "@/ui/MoveButtons"
import { Button } from "@/ui/shadcn/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/shadcn/empty"
import { moveItem } from "@/utils/moveItem"
import { useQuery } from "@tanstack/react-query"
import { Folder, Star, StarOff } from "lucide-react"
import Link from "next/link"
import { useLayoutEffect, useRef, useState } from "react"
import useSaveFeatured from "./useSaveFeatured"

/**
 * Every Project for the Admin, with buttons to feature them and to order the
 * featured ones. The cards only move on a later render, so what gets focus is
 * remembered until then.
 */
const AdminProjects = () => {
  const { data, isPending, isError, isFetching, refetch } = useQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )
  const { mutate: saveFeatured } = useSaveFeatured()
  const [announcement, setAnnouncement] = useState("")

  const restoreFocus = useRef<(() => void) | null>(null)
  useLayoutEffect(() => {
    restoreFocus.current?.()
    restoreFocus.current = null
  }, [data])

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
            Projects you create will be listed here.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link href="/admin-projects/new-project">New Project</Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  const { featured, others } = splitFeatured(data)
  const featuredIds = featured.map((project) => project.id)
  const isFull = featured.length >= MAX_FEATURED_PROJECTS

  const renderCard = (project: ProjectData, number: number) => {
    const index = featuredIds.indexOf(project.id)
    const isFeatured = index >= 0

    return (
      <ProjectCard
        key={project.id}
        data={project}
        number={number}
        href={`/admin-projects/${project.id}`}
        actions={
          <>
            <Button
              id={featureButtonId(project.id)}
              variant="outline"
              size="sm"
              className="pointer-coarse:h-11"
              disabled={isFull && !isFeatured}
              onClick={() => {
                restoreFocus.current = () =>
                  document.getElementById(featureButtonId(project.id))?.focus()
                setAnnouncement(
                  `${project.name} is ${isFeatured ? "no longer" : "now"} featured`
                )
                saveFeatured(
                  isFeatured
                    ? featuredIds.filter((id) => id !== project.id)
                    : [...featuredIds, project.id]
                )
              }}
              aria-label={`${isFeatured ? "Unfeature" : "Feature"} ${project.name}`}
              aria-describedby={isFeatured ? undefined : "others-description"}
            >
              {isFeatured ? <StarOff /> : <Star />}
              {isFeatured ? "Unfeature" : "Feature"}
            </Button>
            {isFeatured && (
              <div className="flex gap-1">
                <MoveButtons
                  horizontal
                  id={project.id}
                  name={project.name}
                  index={index}
                  count={featured.length}
                  onMove={(to, direction) => {
                    restoreFocus.current = () =>
                      focusMoveButton(project.id, direction)
                    setAnnouncement(
                      `${project.name} is now ${to + 1} of ${featured.length}`
                    )
                    saveFeatured(moveItem(featuredIds, index, to))
                  }}
                />
              </div>
            )}
          </>
        }
      />
    )
  }

  return (
    <div className="project-sections">
      <p className="sr-only" role="status">
        {announcement}
      </p>
      <ProjectSection
        id="featured"
        title={`Featured, ${featured.length} of ${MAX_FEATURED_PROJECTS}`}
        description={
          featured.length > 0
            ? "Shown first, and on the home page, in this order."
            : "Nothing is featured yet. Choose Feature on a project below."
        }
      >
        {featured.length > 0 && (
          <div className="projects-grid">
            {featured.map((project, i) => renderCard(project, i + 1))}
          </div>
        )}
      </ProjectSection>
      {others.length > 0 && (
        <ProjectSection
          id="others"
          title="More projects"
          description={
            isFull
              ? `${MAX_FEATURED_PROJECTS} projects are featured. Unfeature one to feature another.`
              : "Ongoing first, then the latest finished."
          }
        >
          <div className="projects-grid">
            {others.map((project, i) =>
              renderCard(project, featured.length + i + 1)
            )}
          </div>
        </ProjectSection>
      )}
    </div>
  )
}

/** The id of a Project's Feature button, for giving it focus. */
const featureButtonId = (id: string) => `${id}-feature`

export default AdminProjects
