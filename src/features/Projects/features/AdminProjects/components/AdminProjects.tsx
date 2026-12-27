"use client"
import ProjectsLoadError from "@/features/Projects/components/ProjectsLoadError"
import { MAX_FEATURED_PROJECTS } from "@/features/Projects/constants/featured"
import createProjectsQueryOptions from "@/features/Projects/hooks/createProjectsQueryOptions"
import { splitFeatured } from "@/features/Projects/utils/featuredProjects"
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
import { ItemGroup } from "@/ui/shadcn/item"
import { Skeleton } from "@/ui/shadcn/skeleton"
import { moveItem } from "@/utils/moveItem"
import { useQuery } from "@tanstack/react-query"
import { Folder, Star, X } from "lucide-react"
import Link from "next/link"
import { useLayoutEffect, useRef, useState } from "react"
import useSaveFeatured from "../hooks/useSaveFeatured"
import AdminProjectItem from "./AdminProjectItem"

const AdminProjects = () => {
  const { data, isPending, isError, isFetching, refetch } = useQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )
  const { mutate: saveFeatured } = useSaveFeatured()
  const [announcement, setAnnouncement] = useState("")

  // The rows only move on a later render, which is when focus can follow
  const restoreFocus = useRef<(() => void) | null>(null)
  useLayoutEffect(() => {
    restoreFocus.current?.()
    restoreFocus.current = null
  }, [data])

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        {[...Array(4).keys()].map((key) => (
          <Skeleton className="h-20" key={key} />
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

  return (
    <div className="flex flex-col gap-12">
      <p className="sr-only" role="status">
        {announcement}
      </p>
      <section className="flex flex-col gap-4" aria-labelledby="featured">
        <div className="flex flex-col gap-1">
          <h2
            id="featured"
            tabIndex={-1}
            className="projects-heading outline-none"
          >
            Featured, {featured.length} of {MAX_FEATURED_PROJECTS}
          </h2>
          <p className="text-muted-foreground">
            Shown first, and on the home page, in this order.
          </p>
        </div>
        {featured.length > 0 ? (
          <ItemGroup>
            {featured.map((project, index) => (
              <AdminProjectItem project={project} key={project.id}>
                <MoveButtons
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
                <Button
                  variant="ghost"
                  size="icon"
                  className="pointer-coarse:size-11"
                  onClick={() => {
                    restoreFocus.current = () =>
                      document.getElementById("featured")?.focus()
                    setAnnouncement(`${project.name} is no longer featured`)
                    saveFeatured(featuredIds.filter((id) => id !== project.id))
                  }}
                  aria-label={`Remove ${project.name} from featured`}
                >
                  <X />
                </Button>
              </AdminProjectItem>
            ))}
          </ItemGroup>
        ) : (
          <p className="border-y py-6">
            Nothing is featured yet. Choose Feature on a project below.
          </p>
        )}
      </section>
      {others.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="others">
          <div className="flex flex-col gap-1">
            <h2 id="others" className="projects-heading">
              Other projects
            </h2>
            <p className="text-muted-foreground" id="others-description">
              {isFull
                ? `${MAX_FEATURED_PROJECTS} projects are featured. Remove one to feature another.`
                : "Ongoing first, then the latest finished."}
            </p>
          </div>
          <ItemGroup>
            {others.map((project) => (
              <AdminProjectItem project={project} key={project.id}>
                <Button
                  variant="outline"
                  size="sm"
                  className="pointer-coarse:h-11"
                  disabled={isFull}
                  onClick={() => {
                    restoreFocus.current = () =>
                      focusMoveButton(project.id, "up")
                    setAnnouncement(`${project.name} is now featured`)
                    saveFeatured([...featuredIds, project.id])
                  }}
                  aria-label={`Feature ${project.name}`}
                  aria-describedby="others-description"
                >
                  <Star /> Feature
                </Button>
              </AdminProjectItem>
            ))}
          </ItemGroup>
        </section>
      )}
    </div>
  )
}

export default AdminProjects
