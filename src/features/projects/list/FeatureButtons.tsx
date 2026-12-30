import { MAX_FEATURED_PROJECTS } from "@/features/projects/constants"
import type { ProjectData } from "@/features/projects/types"
import MoveButtons, { focusMoveButton } from "@/ui/MoveButtons"
import { Button } from "@/ui/shadcn/button"
import { moveItem } from "@/utils/moveItem"
import { Star, StarOff } from "lucide-react"
import type { FeaturedChange } from "./useSaveFeatured"

interface FeatureButtonsProps {
  project: ProjectData
  /** Every Featured Project, in order */
  featuredIds: string[]
  onSave: (change: FeaturedChange) => void
}

/** The Admin's buttons on a card: feature the Project, and order the featured ones. */
const FeatureButtons = ({
  project: { id, name },
  featuredIds,
  onSave,
}: FeatureButtonsProps) => {
  const index = featuredIds.indexOf(id)
  const isFeatured = index >= 0
  const isFull = featuredIds.length >= MAX_FEATURED_PROJECTS
  const buttonId = `${id}-feature`

  return (
    <>
      <Button
        id={buttonId}
        variant="outline"
        size="sm"
        className="pointer-coarse:h-11"
        disabled={isFull && !isFeatured}
        onClick={() =>
          onSave({
            ids: isFeatured
              ? featuredIds.filter((other) => other !== id)
              : [...featuredIds, id],
            announcement: `${name} is ${isFeatured ? "no longer" : "now"} featured`,
            restoreFocus: () => document.getElementById(buttonId)?.focus(),
          })
        }
        aria-label={`${isFeatured ? "Unfeature" : "Feature"} ${name}`}
        aria-describedby={isFeatured ? undefined : "others-description"}
      >
        {isFeatured ? <StarOff /> : <Star />}
        {isFeatured ? "Unfeature" : "Feature"}
      </Button>
      {isFeatured && (
        <div className="flex gap-1">
          <MoveButtons
            horizontal
            id={id}
            name={name}
            index={index}
            count={featuredIds.length}
            onMove={(to, direction) =>
              onSave({
                ids: moveItem(featuredIds, index, to),
                announcement: `${name} is now ${to + 1} of ${featuredIds.length}`,
                restoreFocus: () => focusMoveButton(id, direction),
              })
            }
          />
        </div>
      )}
    </>
  )
}

export default FeatureButtons
