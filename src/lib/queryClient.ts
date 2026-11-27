import { QueryClient } from '@tanstack/react-query'

/**
 * JSONPlaceholder never changes its data and doesn't persist writes, so the
 * React Query cache is the source of truth for anything created or edited here.
 * A background refetch or garbage collection would silently wipe those changes,
 * hence data never goes stale nor gets collected, and no refetch on focus.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: Infinity,
        gcTime: Infinity,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  })
}
