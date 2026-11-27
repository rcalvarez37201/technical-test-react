import { useQuery } from '@tanstack/react-query'
import { getUserPosts } from '../api/posts'

/**
 * One cache entry per user. Deliberately not prefixed with ['users'], so invalidating
 * the users list could never wipe the posts created in this session.
 */
export const postsQueryKey = (userId: number) => ['posts', { userId }] as const

/** Posts of one user, via the nested `/users/:id/posts` endpoint. */
export function usePosts(userId: number) {
  return useQuery({
    queryKey: postsQueryKey(userId),
    queryFn: ({ signal }) => getUserPosts(userId, signal),
  })
}
