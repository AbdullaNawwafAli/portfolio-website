import AdminHero from "@/features/hero/admin/AdminHero"
import { getQueryClient } from "@/lib/query/getQueryClient"
import { createBioQueryOptions } from "@/features/hero/api"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { createEducationQueryOptions } from "@/features/education/api"
import { createSkillsQueryOptions } from "@/features/skills/api"
import { createWorkQueryOptions } from "@/features/work/api"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"

/** Content is edited here, so it is never frozen at build time. */
export const dynamic = "force-dynamic"

/**
 * The home page for the Admin, where the hero is edited in place. It waits for
 * the Bio, while the rest loads in the background.
 */
const AdminHomePage = async () => {
  const queryClient = getQueryClient()

  await queryClient.prefetchQuery(
    createBioQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  queryClient.prefetchQuery(
    createEducationQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  queryClient.prefetchQuery(
    createSkillsQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  queryClient.prefetchQuery(
    createWorkQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayoutWrapper className="gap-0 py-0 md:py-0">
        <AdminHero />
      </PageLayoutWrapper>
    </HydrationBoundary>
  )
}

export default AdminHomePage
