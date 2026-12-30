import ProjectMediaImage from "@/features/projects/components/ProjectMediaImage"
import type { ProjectMediaData } from "@/features/projects/types"
import { Button } from "@/ui/shadcn/button"
import { Play } from "lucide-react"
import { useEffect, useRef } from "react"

interface ProjectMediaStripProps {
  media: ProjectMediaData[]
  selected: number
  onSelect: (index: number) => void
}

/**
 * Small pictures of all the media, for jumping to one of them. It scrolls
 * itself to the selected one, because scrollIntoView can scroll the page too.
 */
const ProjectMediaStrip = ({
  media,
  selected,
  onSelect,
}: ProjectMediaStripProps) => {
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const list = listRef.current
    const item = list?.children[selected] as HTMLElement | undefined
    if (!list || !item) return
    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2,
    })
  }, [selected])

  return (
    <ul ref={listRef} className="project-media-strip no-scrollbar">
      {media.map((item, index) => (
        <li key={item.id} className="shrink-0">
          <Button
            variant="ghost"
            className="project-media-thumb"
            onClick={() => onSelect(index)}
            aria-label={`Show ${item.alt}`}
            aria-current={index === selected}
          >
            <ProjectMediaImage
              item={item}
              alt=""
              width={192}
              height={128}
              className="size-full object-cover"
            />
            {item.type === "vid" && (
              <span className="project-media-thumb-play">
                <Play className="size-3.5 fill-current" />
              </span>
            )}
          </Button>
        </li>
      ))}
    </ul>
  )
}

export default ProjectMediaStrip
