"use client"
import ProjectMediaImage from "@/features/Projects/components/ProjectMediaImage"
import createProjectByIdQueryOption from "@/features/Projects/hooks/createProjectByIdQueryOption"
import type { ProjectMediaData } from "@/features/Projects/types/projectData"
import { getThumbnail } from "@/features/Projects/utils/projectMedia"
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/ui/shadcn/carousel"
import { getVideoPosterUrl, getVideoUrl } from "@/utils/cloudinaryUrls"
import { romanNumeral } from "@/utils/romanNumeral"
import { useQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import ProjectMediaStrip from "./ProjectMediaStrip"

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

  if (!data?.media.length) return null

  return <MediaCarousel media={data.media} />
}

const MediaCarousel = ({ media }: { media: ProjectMediaData[] }) => {
  const [startIndex] = useState(() => media.indexOf(getThumbnail(media)))
  const [carousel, setCarousel] = useState<CarouselApi>()
  const [selected, setSelected] = useState(startIndex)

  useEffect(() => {
    if (!carousel) return

    const update = () => {
      const index = carousel.selectedScrollSnap()
      setSelected(index)
      // A video that is out of view shouldn't keep playing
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
  const caption = media[selected]?.description

  return (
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
        // Shows the thumbnail before the carousel starts, which then takes over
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
                <ProjectMediaImage
                  item={item}
                  width={2000}
                  height={1500}
                  sizes="100vw"
                  className="project-media-item"
                  preload={index === startIndex}
                />
              )}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      {(hasMany || caption) && (
        <div className="project-media-bar">
          <p className="max-w-prose flex-1 text-pretty">{caption}</p>
          {hasMany && (
            <div className="flex shrink-0 items-center gap-2">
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
              <CarouselPrevious className="static size-9 translate-0 pointer-coarse:size-11" />
              <CarouselNext className="static size-9 translate-0 pointer-coarse:size-11" />
            </div>
          )}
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
  )
}

export default ProjectMediaViewer
