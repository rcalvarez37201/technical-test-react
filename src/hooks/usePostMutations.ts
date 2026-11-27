import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPost } from '../api/posts'
import type { Post, PostInput } from '../api/types'
import { postsQueryKey } from './usePosts'

// JSONPlaceholder answers every POST with id 101, so two new posts would collide.
// Local ids start well above the 100 server posts, which also keeps "newest first" ordering.
let lastLocalId = 10_000
const nextLocalId = () => ++lastLocalId

/**
 * Sends the real POST (so the request is visible and errors are handled), then
 * prepends the result to the cached list, since the API doesn't store it.
 */
export function useCreatePost(userId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: PostInput) => createPost(userId, input),
    onSuccess: (created) => {
      const post: Post = { ...created, id: nextLocalId(), userId, isLocal: true }
      queryClient.setQueryData<Post[]>(postsQueryKey(userId), (posts = []) => [post, ...posts])
    },
  })
}
