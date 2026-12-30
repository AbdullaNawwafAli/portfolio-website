import type { ReactNode } from "react"

interface ProjectSectionProps {
  id: string
  title: string
  description?: string
  /** The cards */
  children: ReactNode
}

/** A titled group of project cards */
const ProjectSection = ({
  id,
  title,
  description,
  children,
}: ProjectSectionProps) => (
  <section className="flex flex-col gap-5" aria-labelledby={id}>
    <div className="flex flex-col gap-1">
      <h2 id={id} className="text-2xl font-semibold">
        {title}
      </h2>
      {description && (
        <p id={`${id}-description`} className="text-muted-foreground">
          {description}
        </p>
      )}
    </div>
    {children}
  </section>
)

export default ProjectSection
