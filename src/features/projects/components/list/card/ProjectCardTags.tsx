"use client"
import ProjectTag, {
  TagBadge,
} from "@/features/projects/components/shared/ProjectTag"
import type { ProjectTagData } from "@/features/projects/data/schemas"
import { countFitting } from "@/features/projects/utils/countFitting"
import { useEffect, useRef, useState } from "react"

/**
 * The tags that fit on one line, then how many more there are. Those left out
 * are only hidden, so that they can still be measured. Each tag is observed
 * too, since its width changes when the font loads.
 */
const ProjectCardTags = ({ tags }: { tags: ProjectTagData[] }) => {
  const listRef = useRef<HTMLUListElement>(null)
  const [fitting, setFitting] = useState(1)

  useEffect(() => {
    const list = listRef.current
    if (!list) return

    const observer = new ResizeObserver(() => {
      const widths = [...list.children].map(
        (item) => item.getBoundingClientRect().width
      )
      const indicatorWidth = widths.pop() ?? 0
      setFitting(
        countFitting(widths, {
          available: list.clientWidth,
          gap: parseFloat(getComputedStyle(list).columnGap) || 0,
          indicatorWidth,
        })
      )
    })
    observer.observe(list)
    for (const item of list.children) observer.observe(item)
    return () => observer.disconnect()
  }, [tags])

  if (!tags.length) return null

  const hiddenCount = Math.max(tags.length - fitting, 0)

  return (
    <ul ref={listRef} className="project-card-tags" aria-label="Tags">
      {tags.map((tag, index) => (
        <li key={tag.id} data-hidden={index >= fitting || undefined}>
          <ProjectTag tag={tag} />
        </li>
      ))}
      <li data-hidden={hiddenCount === 0 || undefined}>
        <TagBadge>
          <span aria-hidden="true">+{hiddenCount}</span>
          <span className="sr-only">{hiddenCount} more</span>
        </TagBadge>
      </li>
    </ul>
  )
}

export default ProjectCardTags
