import createEducationQueryOptions from "@/features/Hero/features/EducationSheet/hooks/createEducationQueryOptions"
import Hero from "@/features/Hero/features/Hero/components/Hero"
import createSkillsQueryOptions from "@/features/Hero/features/SkillSheet/hooks/createSkillsQueryOptions"
import createWorkQueryOptions from "@/features/Hero/features/WorkSheet/hooks/createWorkQueryOptions"
import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"
import FeaturedProjects from "@/features/Projects/components/FeaturedProjects"
import createProjectsQueryOptions from "@/features/Projects/hooks/createProjectsQueryOptions"
import { getQueryClient } from "@/features/TanStackQuery/lib/getQueryClient"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"

// Content is edited in the admin pages, so never freeze it at build time
export const dynamic = "force-dynamic"

export default async function Home() {
  const queryClient = getQueryClient()

  await Promise.all([
    queryClient.prefetchQuery(
      createBioQueryOptions({ staleTime: 1000 * 60 * 5 })
    ),
    queryClient.prefetchQuery(
      createProjectsQueryOptions({ staleTime: 1000 * 60 * 5 })
    ),
    // The hero shows the current role from this
    queryClient.prefetchQuery(
      createWorkQueryOptions({ staleTime: 1000 * 60 * 5 })
    ),
  ])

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
