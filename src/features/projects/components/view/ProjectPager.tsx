"use client"
import { projectsQuery } from "@/features/projects/data/api"
import { getNeighbours } from "@/features/projects/utils/projectOrder"
import { Button } from "@/ui/shadcn/button"
import { Separator } from "@/ui/shadcn/separator"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, ArrowRight } from "lucide-react"
import Link from "next/link"

interface ProjectPagerProps {
  projectId: string
}

/** Links to the projects before and after this one in the list */
const ProjectPager = ({ projectId }: ProjectPagerProps) => {
  const { data } = useQuery(projectsQuery)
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
            <Link href={`/projects/${previous.id}`}>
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
            <Link href={`/projects/${next.id}`}>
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
