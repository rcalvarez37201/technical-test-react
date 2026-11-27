import { QueryClient } from '@tanstack/react-query'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // JSONPlaceholder data never changes, and writes only live in this cache:
        // a background refetch or garbage collection would wipe the posts the user created.
        staleTime: Infinity,
        gcTime: Infinity,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  })
}
