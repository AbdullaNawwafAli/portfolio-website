import { Button } from "@/ui/shadcn/button"
import type { ReactNode } from "react"

interface ProjectMediaThumbProps {
  label: string
  isSelected: boolean
  /** Marks an item with a problem */
  isInvalid?: boolean
  onSelect: () => void
  /** The picture, and any marks on top of it */
  children: ReactNode
}

/** A small picture in a strip of Media, which opens the item it stands for. */
const ProjectMediaThumb = ({
  label,
  isSelected,
  isInvalid,
  onSelect,
  children,
}: ProjectMediaThumbProps) => (
  <li className="shrink-0">
    <Button
      type="button"
      variant="ghost"
      className="project-media-thumb"
      data-invalid={isInvalid || undefined}
      onClick={onSelect}
      aria-label={label}
      aria-current={isSelected}
    >
      {children}
    </Button>
  </li>
)

export default ProjectMediaThumb
