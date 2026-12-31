import type { ProjectTagData } from "@/features/projects/data/schemas"
import { Badge } from "@/ui/shadcn/badge"
import type { ReactNode } from "react"
import CloudinaryImage from "@/ui/CloudinaryImage"

/** The small logo in front of a tag that is linked to a skill */
export const SkillLogo = ({
  cloudinaryId,
}: {
  cloudinaryId?: string | null
}) =>
  cloudinaryId ? (
    <CloudinaryImage
      src={cloudinaryId}
      alt=""
      width={16}
      height={16}
      className="size-4 shrink-0 object-contain"
    />
  ) : null

/** The outlined box around a tag, or around a count of tags */
export const TagBadge = ({ children }: { children: ReactNode }) => (
  <Badge
    variant="outline"
    className="max-w-full gap-1.5 rounded-none border-input/50 text-sm"
  >
    {children}
  </Badge>
)

/** A Tag, with the logo of the Skill it is linked to. */
const ProjectTag = ({ tag }: { tag: ProjectTagData }) => (
  <TagBadge>
    <SkillLogo cloudinaryId={tag.skillLogoCloudinaryId} />
    <span className="truncate">{tag.text}</span>
  </TagBadge>
)

export default ProjectTag
