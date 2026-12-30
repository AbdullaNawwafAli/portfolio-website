import MoveButtons from "@/ui/MoveButtons"
import { Badge } from "@/ui/shadcn/badge"
import { Button } from "@/ui/shadcn/button"
import { Trash } from "lucide-react"
import type {
  MediaItemActions,
  ProjectMediaFormItem,
} from "./ProjectMediaField"

interface MediaItemButtonsProps {
  item: ProjectMediaFormItem
  index: number
  count: number
  actions: MediaItemActions
}

/** The buttons that make a media item the thumbnail, move it or remove it. */
const MediaItemButtons = ({
  item,
  index,
  count,
  actions,
}: MediaItemButtonsProps) => {
  const name = item.alt.trim() || `item ${index + 1}`

  return (
    <div className="flex flex-wrap items-center gap-1">
      {item.isThumbnail ? (
        <Badge className="mr-auto h-8 rounded-none px-3 text-sm">
          Thumbnail
        </Badge>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mr-auto pointer-coarse:h-11"
          onClick={actions.onChooseThumbnail}
          aria-label={`Use ${name} as thumbnail`}
        >
          Use as thumbnail
        </Button>
      )}
      <MoveButtons
        horizontal
        id={item.key}
        name={name}
        index={index}
        count={count}
        onMove={actions.onMove}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="pointer-coarse:size-11"
        onClick={actions.onRemove}
        aria-label={`Remove ${name}`}
      >
        <Trash />
      </Button>
    </div>
  )
}

export default MediaItemButtons
