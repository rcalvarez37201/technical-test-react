import { useQuery } from '@tanstack/react-query'
import { getUserPosts } from '../api/posts'

/** Nested under the user so each user's list is cached (and mutated) independently. */
export const postsQueryKey = (userId: number) => ['users', userId, 'posts'] as const

/** Posts of one user, via the nested `/users/:id/posts` endpoint. */
export function usePosts(userId: number) {
  return useQuery({
    queryKey: postsQueryKey(userId),
    queryFn: ({ signal }) => getUserPosts(userId, signal),
  })
}
