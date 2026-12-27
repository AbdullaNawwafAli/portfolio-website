import ProjectMediaImage from "@/features/Projects/components/ProjectMediaImage"
import type { ProjectData } from "@/features/Projects/types/projectData"
import { getThumbnail } from "@/features/Projects/utils/projectMedia"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/ui/shadcn/item"
import { formatDateRange } from "@/utils/dateUtils"
import { Images } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

interface AdminProjectItemProps {
  project: ProjectData
  /** The buttons at the end */
  children: ReactNode
}

const AdminProjectItem = ({ project, children }: AdminProjectItemProps) => {
  const thumbnail = getThumbnail(project.media)

  return (
    <Item role="listitem" className="admin-project">
      <ItemMedia variant="image" className="admin-project-image">
        {thumbnail ? (
          <ProjectMediaImage item={thumbnail} alt="" width={144} height={96} />
        ) : (
          <Images className="size-4 text-muted-foreground" />
        )}
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="text-base wrap-anywhere">
          <Link
            href={`/admin-projects/${project.id}`}
            className="underline-offset-4 hover:underline"
          >
            {project.name}
          </Link>
        </ItemTitle>
        <ItemDescription className="tabular-nums">
          {formatDateRange(project.startDate, project.finishDate, "MMM yyyy")}
        </ItemDescription>
      </ItemContent>
      <ItemActions className="gap-1">{children}</ItemActions>
    </Item>
  )
}

export default AdminProjectItem
