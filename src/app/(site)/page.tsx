import { isAdmin } from "@/features/auth/isAdmin"
import { createEducationQueryOptions } from "@/features/education/api"
import { bioQuery } from "@/features/hero/api"
import Hero from "@/features/hero/Hero"
import { projectsQuery } from "@/features/projects/api"
import FeaturedProjects from "@/features/projects/list/FeaturedProjects"
import { createSkillsQueryOptions } from "@/features/skills/api"
import { createWorkQueryOptions } from "@/features/work/api"
import { getQueryClient } from "@/lib/query/getQueryClient"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"

/**
 * The home page: the hero, which the Admin edits in place, then the Featured
 * Projects. It waits for what is seen first, while the Work Entries, Education
 * Entries and Skill Groups load in the background.
 */
export default async function Home() {
  const queryClient = getQueryClient()

  queryClient.prefetchQuery(createWorkQueryOptions())
  queryClient.prefetchQuery(createEducationQueryOptions())
  queryClient.prefetchQuery(createSkillsQueryOptions())

  const [admin] = await Promise.all([
    isAdmin(),
    queryClient.prefetchQuery(bioQuery),
    queryClient.prefetchQuery(projectsQuery),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper className="gap-0 py-0 md:py-0">
        <Hero isAdmin={admin} />
        <FeaturedProjects />
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}
