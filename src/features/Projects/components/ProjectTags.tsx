import type { ProjectTagData } from "@/features/Projects/types/projectData"
import { Badge } from "@/ui/shadcn/badge"
import SkillLogo from "./SkillLogo"

const ProjectTags = ({ tags }: { tags: ProjectTagData[] }) => {
  if (!tags.length) return null

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag.id} className="max-w-full">
          <Badge variant="secondary" className="max-w-full gap-1.5 text-sm">
            <SkillLogo cloudinaryId={tag.skillLogoCloudinaryId} />
            <span className="truncate">{tag.text}</span>
          </Badge>
        </li>
      ))}
    </ul>
  )
}

export default ProjectTags
