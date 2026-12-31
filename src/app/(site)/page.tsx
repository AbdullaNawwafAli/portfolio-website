import { isAdmin } from "@/features/auth/isAdmin"
import {
  educationApi,
  skillsApi,
  workApi,
} from "@/features/background/data/api"
import { bioQuery } from "@/features/hero/data/api"
import Hero from "@/features/hero/components/view/Hero"
import { projectsQuery } from "@/features/projects/data/api"
import FeaturedProjects from "@/features/projects/components/list/FeaturedProjects"
import { getQueryClient } from "@/lib/query/getQueryClient"
import PageLayoutWrapper from "@/ui/page/PageLayoutWrapper"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"

/**
 * The home page: the hero, which the Admin edits in place, then the Featured
 * Projects. It waits for what is seen first, while the Work Entries, Education
 * Entries and Skill Groups load in the background.
 */
export default async function Home() {
  const queryClient = getQueryClient()

  queryClient.prefetchQuery(workApi.query)
  queryClient.prefetchQuery(educationApi.query)
  queryClient.prefetchQuery(skillsApi.query)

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
