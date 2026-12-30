import { createProjectsQueryOptions } from "@/features/projects/api"
import { MAX_FEATURED_PROJECTS } from "@/features/projects/constants"
import { Checkbox } from "@/ui/shadcn/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/ui/shadcn/field"
import { useQuery } from "@tanstack/react-query"

interface FeaturedCheckboxProps {
  /** Left out for a new Project */
  projectId?: string
  checked: boolean
  onChange: (checked: boolean) => void
  onBlur: () => void
}

/** Features the Project. Can't be ticked while the most allowed are featured already. */
const FeaturedCheckbox = ({
  projectId,
  checked,
  onChange,
  onBlur,
}: FeaturedCheckboxProps) => {
  const { data: featuredElsewhere = 0 } = useQuery(
    createProjectsQueryOptions({
      select: (projects) =>
        projects.filter(
          (project) =>
            project.featuredPosition !== null && project.id !== projectId
        ).length,
    })
  )
  const isDisabled = featuredElsewhere >= MAX_FEATURED_PROJECTS && !checked

  return (
    <Field orientation="horizontal" data-disabled={isDisabled}>
      <Checkbox
        id="featured"
        className="relative after:absolute after:-inset-3.5"
        checked={checked}
        disabled={isDisabled}
        onBlur={onBlur}
        onCheckedChange={(next) => onChange(next === true)}
        aria-describedby="featured-description"
      />
      <FieldContent>
        <FieldLabel htmlFor="featured">Featured</FieldLabel>
        <FieldDescription id="featured-description">
          {isDisabled
            ? `${MAX_FEATURED_PROJECTS} projects are already featured. Remove one on the projects page first.`
            : "Shown first, and on the home page. Change the order on the projects page."}
        </FieldDescription>
      </FieldContent>
    </Field>
  )
}

export default FeaturedCheckbox
