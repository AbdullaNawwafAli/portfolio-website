import type { ProjectData } from "@/features/projects/data/schemas"

/** Turns a date into a number to sort by. No date counts as the latest. */
const time = (date: Date | string | null) =>
  date ? new Date(date).getTime() : Infinity

/** The same order as getProjectsDb, for showing a change before it is saved */
function compareProjects(a: ProjectData, b: ProjectData) {
  if (a.featuredPosition !== b.featuredPosition) {
    return (a.featuredPosition ?? Infinity) - (b.featuredPosition ?? Infinity)
  }
  if (time(a.finishDate) !== time(b.finishDate)) {
    return time(b.finishDate) - time(a.finishDate)
  }
  return (
    time(b.startDate) - time(a.startDate) ||
    (a.name < b.name ? -1 : Number(a.name > b.name))
  )
}

/** Separates the Featured Projects from the others, keeping their order. */
export function splitFeatured(projects: ProjectData[]) {
  return {
    featured: projects.filter((project) => project.featuredPosition !== null),
    others: projects.filter((project) => project.featuredPosition === null),
  }
}

/** Features exactly these projects, in this order. */
export function withFeatured(projects: ProjectData[], ids: string[]) {
  return projects
    .map((project) => {
      const index = ids.indexOf(project.id)
      return { ...project, featuredPosition: index < 0 ? null : index + 1 }
    })
    .sort(compareProjects)
}

/** The items just before and after the one with this id */
export function getNeighbours<T extends { id: string }>(
  items: T[],
  id: string
): { previous?: T; next?: T } {
  const index = items.findIndex((item) => item.id === id)
  if (index < 0) return {}

  return { previous: items[index - 1], next: items[index + 1] }
}
