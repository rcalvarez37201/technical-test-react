import { useQuery } from '@tanstack/react-query'
import { getPostComments } from '../api/posts'

/**
 * Comments of a post, fetched lazily: only once `enabled` (the user expanded
 * them), so opening a user doesn't fire ten extra requests.
 */
export function useComments(postId: number, enabled: boolean) {
  return useQuery({
    queryKey: ['posts', postId, 'comments'],
    queryFn: ({ signal }) => getPostComments(postId, signal),
    enabled,
  })
}
