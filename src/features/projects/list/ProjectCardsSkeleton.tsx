import { MAX_FEATURED_PROJECTS } from "@/features/projects/constants"
import { Skeleton } from "@/ui/shadcn/skeleton"

/** Stands in for the project cards while they load. */
const ProjectCardsSkeleton = () => (
  <div className="projects-grid">
    {[...Array(MAX_FEATURED_PROJECTS).keys()].map((key) => (
      <div className="project-card" key={key}>
        <Skeleton className="my-1 ml-auto h-5 w-3/5 rounded-none" />
        <Skeleton className="project-card-cover" />
        <div className="flex justify-between gap-4 pt-1">
          <Skeleton className="h-6 w-1/4 rounded-none" />
          <Skeleton className="h-6 w-2/5 rounded-none" />
        </div>
      </div>
    ))}
  </div>
)

export default ProjectCardsSkeleton
