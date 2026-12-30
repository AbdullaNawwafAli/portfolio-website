import type { ProjectTagData } from "@/features/projects/types"
import ProjectTag from "@/features/projects/ProjectTag"

/** All the Tags of a Project. */
const ProjectTags = ({ tags }: { tags: ProjectTagData[] }) => {
  if (!tags.length) return null

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag.id} className="max-w-full">
          <ProjectTag tag={tag} />
        </li>
      ))}
    </ul>
  )
}

export default ProjectTags
