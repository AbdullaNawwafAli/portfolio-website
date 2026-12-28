"use client"
import createProjectsQueryOptions from "@/features/Projects/hooks/createProjectsQueryOptions"
import { getNeighbours } from "@/features/Projects/utils/getNeighbours"
import { Button } from "@/ui/shadcn/button"
import { Separator } from "@/ui/shadcn/separator"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, ArrowRight } from "lucide-react"
import Link from "next/link"

interface ProjectPagerProps {
  projectId: string
  /** The list that the projects are under */
  basePath: "/projects" | "/admin-projects"
}

/** Links to the projects before and after this one in the list */
const ProjectPager = ({ projectId, basePath }: ProjectPagerProps) => {
  const { data } = useQuery(
    createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )
  const { previous, next } = getNeighbours(data ?? [], projectId)

  if (!previous && !next) return null

  return (
    <div className="project-pager">
      <Separator className="intro-ornament" />
      <nav aria-label="Other projects" className="project-pager-links">
        {previous && (
          <Button
            asChild
            variant="branch"
            className="project-pager-link branch-link-reverse"
          >
            <Link href={`${basePath}/${previous.id}`}>
              <ArrowLeft className="size-5" />
              <span className="project-pager-text">
                <span className="project-pager-label">Previous</span>{" "}
                {previous.name}
              </span>
            </Link>
          </Button>
        )}
        {next && (
          <Button
            asChild
            variant="branch"
            className="project-pager-link project-pager-next"
          >
            <Link href={`${basePath}/${next.id}`}>
              <span className="project-pager-text">
                <span className="project-pager-label">Next</span> {next.name}
              </span>
              <ArrowRight className="size-5" />
            </Link>
          </Button>
        )}
      </nav>
    </div>
  )
}

export default ProjectPager
