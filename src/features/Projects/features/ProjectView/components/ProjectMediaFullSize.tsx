import ProjectMediaImage from "@/features/Projects/components/ProjectMediaImage"
import type { ProjectMediaData } from "@/features/Projects/types/projectData"
import { Button } from "@/ui/shadcn/button"
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/ui/shadcn/dialog"
import { X } from "lucide-react"

interface ProjectMediaFullSizeProps {
  item: ProjectMediaData
  onClose: () => void
}

/** One image over the whole screen. Goes inside a Dialog. */
const ProjectMediaFullSize = ({ item, onClose }: ProjectMediaFullSizeProps) => (
  <DialogContent
    className="project-media-full"
    showCloseButton={false}
    // It covers the screen, so there is no outside to click on
    onClick={onClose}
    {...(!item.description && { "aria-describedby": undefined })}
  >
    <DialogTitle className="sr-only">{item.alt}</DialogTitle>
    <DialogClose asChild>
      <Button
        variant="outline"
        size="icon"
        className="justify-self-end rounded-full pointer-coarse:size-11"
      >
        <X />
        <span className="sr-only">Close</span>
      </Button>
    </DialogClose>
    <ProjectMediaImage
      item={item}
      width={3000}
      height={2000}
      sizes="100vw"
      className="row-start-2 size-full min-h-0 object-contain"
    />
    {item.description && (
      <DialogDescription className="row-start-3 mx-auto max-w-prose text-base text-pretty text-foreground">
        {item.description}
      </DialogDescription>
    )}
  </DialogContent>
)

export default ProjectMediaFullSize
