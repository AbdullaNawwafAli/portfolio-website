import { MAX_FEATURED_PROJECTS } from "@/features/Projects/constants/featured"
import { Skeleton } from "@/ui/shadcn/skeleton"

const ProjectCardsSkeleton = () => (
  <div className="projects-grid">
    {[...Array(MAX_FEATURED_PROJECTS).keys()].map((key) => (
      <div className="project-card" key={key}>
        <Skeleton className="project-card-cover" />
        <Skeleton className="h-7 w-3/5" />
        <Skeleton className="h-5 w-2/5" />
      </div>
    ))}
  </div>
)

export default ProjectCardsSkeleton
