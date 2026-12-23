"use client"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import CloudinaryImage from "@/ui/CloudinaryImage"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/ui/shadcn/carousel"
import { getVideoPosterUrl, getVideoUrl } from "@/utils/cloudinaryUrls"
import { useQuery } from "@tanstack/react-query"

interface ProjectMediaViewerProps {
  projectId: string
}

const ProjectMediaViewer = ({ projectId }: ProjectMediaViewerProps) => {
  const { data } = useQuery(
    createProjectByIdQueryOption(
      { projectId: projectId },
      { staleTime: 1000 * 60 * 5 }
    )
  )

  const media = data?.media

  if (!media?.length) return null

  return (
    <Carousel className="project-view-media" aria-label="Project media">
      <CarouselContent>
        {media.map((mediaItem) => (
          <CarouselItem key={mediaItem.id}>
            <figure className="flex flex-col gap-3">
              <div className="project-media-frame">
                {mediaItem.type === "vid" ? (
                  <video
                    controls
                    playsInline
                    preload="none"
                    poster={getVideoPosterUrl(mediaItem.cloudinaryId)}
                    src={getVideoUrl(mediaItem.cloudinaryId)}
                    aria-label={mediaItem.alt}
                    className="project-media-item h-full"
                  />
                ) : (
                  <CloudinaryImage
                    src={mediaItem.cloudinaryId}
                    alt={mediaItem.alt}
                    width={1600}
                    height={1200}
                    sizes="(min-width: 768px) 70vw, 100vw"
                    className="project-media-item h-full"
                  />
                )}
              </div>
              <figcaption className="text-sm text-muted-foreground">
                {mediaItem.description}
              </figcaption>
            </figure>
          </CarouselItem>
        ))}
      </CarouselContent>
      {media.length > 1 && (
        <div className="mt-4 flex gap-2">
          <CarouselPrevious className="static translate-0" />
          <CarouselNext className="static translate-0" />
        </div>
      )}
    </Carousel>
  )
}

export default ProjectMediaViewer
