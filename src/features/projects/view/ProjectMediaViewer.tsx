"use client"
import ProjectMediaImage from "@/features/projects/components/ProjectMediaImage"
import { createProjectByIdQueryOption } from "@/features/projects/api"
import type { ProjectMediaData } from "@/features/projects/types"
import { getThumbnail } from "@/features/projects/utils/projectMedia"
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/ui/shadcn/carousel"
import { Button } from "@/ui/shadcn/button"
import { Dialog, DialogTrigger } from "@/ui/shadcn/dialog"
import { getVideoPosterUrl, getVideoUrl } from "@/utils/cloudinaryUrls"
import { romanNumeral } from "@/utils/romanNumeral"
import { useQuery } from "@tanstack/react-query"
import { Maximize2 } from "lucide-react"
import { useEffect, useState } from "react"
import ProjectMediaFullSize from "./ProjectMediaFullSize"
import ProjectMediaStrip from "./ProjectMediaStrip"

interface ProjectMediaViewerProps {
  projectId: string
}

/** The Media of a Project. Shows nothing when there is none. */
const ProjectMediaViewer = ({ projectId }: ProjectMediaViewerProps) => {
  const { data } = useQuery(
    createProjectByIdQueryOption(
      { projectId: projectId },
      { staleTime: 1000 * 60 * 5 }
    )
  )

  if (!data?.media.length) return null

  return <MediaCarousel media={data.media} />
}

/**
 * A carousel of images and videos that starts at the Thumbnail.
 *
 * - The content is moved into place by a style until the carousel starts and
 *   takes over.
 * - Videos pause when they go out of view. They have their own full screen
 *   button.
 * - Images open at full size when clicked. The button below does the same for
 *   the keyboard, so the image itself is skipped when tabbing.
 */
const MediaCarousel = ({ media }: { media: ProjectMediaData[] }) => {
  const [startIndex] = useState(() => media.indexOf(getThumbnail(media)))
  const [carousel, setCarousel] = useState<CarouselApi>()
  const [selected, setSelected] = useState(startIndex)
  const [isFullSize, setIsFullSize] = useState(false)

  useEffect(() => {
    if (!carousel) return

    const update = () => {
      const index = carousel.selectedScrollSnap()
      setSelected(index)
      carousel.slideNodes().forEach((slide, i) => {
        if (i !== index) slide.querySelector("video")?.pause()
      })
    }
    carousel.on("select", update)
    carousel.on("reInit", update)

    return () => {
      carousel.off("select", update)
      carousel.off("reInit", update)
    }
  }, [carousel])

  const hasMany = media.length > 1
  const current = media[selected]
  const caption = current?.description
  const isImage = current?.type === "img"

  return (
    <Dialog open={isFullSize} onOpenChange={setIsFullSize}>
      <Carousel
        className="project-view-media"
        aria-label="Project photos and videos"
        setApi={setCarousel}
        opts={{
          startIndex,
          breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
        }}
      >
        <CarouselContent
          className="ml-0"
          style={{ transform: `translate3d(${startIndex * -100}%, 0, 0)` }}
        >
          {media.map((item, index) => (
            <CarouselItem
              key={item.id}
              className="pl-0"
              aria-label={`${index + 1} of ${media.length}`}
              inert={index !== selected}
            >
              <div className="project-media-frame">
                {item.type === "vid" ? (
                  <video
                    controls
                    playsInline
                    preload="none"
                    poster={getVideoPosterUrl(item.cloudinaryId)}
                    src={getVideoUrl(item.cloudinaryId)}
                    aria-label={item.alt}
                    className="project-media-item"
                  />
                ) : (
                  <Button
                    variant="ghost"
                    className="project-media-open"
                    tabIndex={-1}
                    onClick={() => setIsFullSize(true)}
                  >
                    <ProjectMediaImage
                      item={item}
                      width={2000}
                      height={1500}
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      className="project-media-item"
                      preload={index === startIndex}
                    />
                  </Button>
                )}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {(hasMany || caption || isImage) && (
          <div className="project-media-bar">
            {caption && <p className="project-media-caption">{caption}</p>}
            <div className="ml-auto flex shrink-0 items-center gap-2">
              {hasMany && (
                <p
                  className="mr-2 text-muted-foreground [word-spacing:0.15em]"
                  aria-live="polite"
                >
                  <span aria-hidden>
                    {romanNumeral(selected + 1)} of {romanNumeral(media.length)}
                  </span>
                  <span className="sr-only">
                    {selected + 1} of {media.length}
                  </span>
                </p>
              )}
              {isImage && (
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full pointer-coarse:size-11"
                  >
                    <Maximize2 />
                    <span className="sr-only">View full size</span>
                  </Button>
                </DialogTrigger>
              )}
              {hasMany && (
                <>
                  <CarouselPrevious className="static size-9 translate-0 pointer-coarse:size-11" />
                  <CarouselNext className="static size-9 translate-0 pointer-coarse:size-11" />
                </>
              )}
            </div>
          </div>
        )}
        {hasMany && (
          <ProjectMediaStrip
            media={media}
            selected={selected}
            onSelect={(index) => carousel?.scrollTo(index)}
          />
        )}
      </Carousel>
      {isImage && (
        <ProjectMediaFullSize
          item={current}
          onClose={() => setIsFullSize(false)}
        />
      )}
    </Dialog>
  )
}

export default ProjectMediaViewer
