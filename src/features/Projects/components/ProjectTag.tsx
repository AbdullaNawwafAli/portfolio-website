import type { ProjectTagData } from "@/features/Projects/types/projectData"
import { Badge } from "@/ui/shadcn/badge"
import type { ReactNode } from "react"
import SkillLogo from "./SkillLogo"

/** The outlined box around a tag, or around a count of tags */
export const TagBadge = ({ children }: { children: ReactNode }) => (
  <Badge
    variant="outline"
    className="max-w-full gap-1.5 rounded-none border-input/50 text-sm"
  >
    {children}
  </Badge>
)

const ProjectTag = ({ tag }: { tag: ProjectTagData }) => (
  <TagBadge>
    <SkillLogo cloudinaryId={tag.skillLogoCloudinaryId} />
    <span className="truncate">{tag.text}</span>
  </TagBadge>
)

export default ProjectTag
