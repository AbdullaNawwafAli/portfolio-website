import {
  isServer,
  QueryClient,
  defaultShouldDehydrateQuery,
} from "@tanstack/react-query"

/**
 * Makes the store for fetched data. Queries that are still pending are sent to
 * the browser too, so that a page doesn't have to wait for them. Errors aren't
 * redacted, because Next.js detects dynamic pages by them and redacts them
 * itself.
 */
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
      },
      dehydrate: {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === "pending",
        shouldRedactErrors: () => false,
      },
    },
  })
}

let browserQueryClient: QueryClient | undefined = undefined

/**
 * Returns the store for fetched data: a new one for each request on the server,
 * so that nothing is shared between Visitors, and always the same one in the
 * browser, so that React can't lose it by suspending during the first render.
 */
export function getQueryClient() {
  if (isServer) return makeQueryClient()

  browserQueryClient ??= makeQueryClient()
  return browserQueryClient
}
