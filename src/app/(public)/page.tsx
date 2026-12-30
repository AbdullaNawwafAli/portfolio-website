import { createEducationQueryOptions } from "@/features/education/api"
import Hero from "@/features/hero/components/Hero"
import { createSkillsQueryOptions } from "@/features/skills/api"
import { createWorkQueryOptions } from "@/features/work/api"
import { createBioQueryOptions } from "@/features/hero/api"
import FeaturedProjects from "@/features/projects/components/FeaturedProjects"
import { createProjectsQueryOptions } from "@/features/projects/api"
import { getQueryClient } from "@/lib/query/getQueryClient"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"

/**
 * Content is edited in the admin pages, so it is never frozen at build time.
 */
export const dynamic = "force-dynamic"

/**
 * The home page: the hero, then the Featured Projects. It waits for what is
 * seen first, while the Work Entries, Education Entries and Skill Groups load
 * in the background.
 */
export default async function Home() {
  const queryClient = getQueryClient()

  await Promise.all([
    queryClient.prefetchQuery(
      createBioQueryOptions({ staleTime: 1000 * 60 * 5 })
    ),
    queryClient.prefetchQuery(
      createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
    ),
  ])

  queryClient.prefetchQuery(
    createWorkQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  queryClient.prefetchQuery(
    createEducationQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  queryClient.prefetchQuery(
    createSkillsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper className="gap-0 py-0 md:py-0">
        <Hero />
        <FeaturedProjects />
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}
