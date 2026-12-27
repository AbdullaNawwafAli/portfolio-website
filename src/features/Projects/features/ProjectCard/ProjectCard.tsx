import { ProjectData } from "@/features/Projects/types/projectData"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { Badge } from "@/ui/shadcn/badge"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/ui/shadcn/empty"
import { getVideoPosterUrl } from "@/utils/cloudinaryUrls"
import { formatDateRange } from "@/utils/dateUtils"
import { Images } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

interface ProjectCardProps {
  data: ProjectData
  admin?: boolean
}

const coverSizes = "(min-width: 768px) 60vw, 100vw"

const ProjectCard = ({ data, admin }: ProjectCardProps) => {
  const cover = data.media?.[0]

  return (
    <article className="project-card group">
      <div className="project-card-cover">
        {cover?.type === "img" && (
          <CloudinaryImage
            alt={cover.alt}
            src={cover.cloudinaryId}
            width={1200}
            height={800}
            sizes={coverSizes}
            className="project-card-image"
          />
        )}
        {cover?.type === "vid" && (
          <Image
            alt={cover.alt}
            src={getVideoPosterUrl(cover.cloudinaryId)}
            width={1200}
            height={800}
            sizes={coverSizes}
            className="project-card-image"
          />
        )}
        {!cover && (
          <Empty className="h-full">
            <EmptyHeader>
              <EmptyMedia>
                <Images className="size-8 text-muted-foreground" />
              </EmptyMedia>
              <EmptyDescription>No images or videos yet</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="project-card-title">
          {/* The after element makes the whole card clickable */}
          <Link
            href={`${admin ? "/admin-projects" : "/projects"}/${data.id}`}
            className="after:absolute after:inset-0"
          >
            {data.name}
          </Link>
        </h3>
        <div className="project-card-meta">
          <span>
            {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
          </span>
          {admin && (
            <span>
              Order {data.order}
              {data.featured && ", featured"}
            </span>
          )}
        </div>
      </div>
      {!!data.tags?.length && (
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {data.tags.map((tag) => (
            <li key={tag.id}>
              <Badge variant="secondary">{tag.text}</Badge>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

export default ProjectCard
