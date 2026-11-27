import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPost, deletePost, updatePost } from '../api/posts'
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

/**
 * PATCHes a post and writes the change into the cache.
 * Posts created in this session don't exist on the server (PATCH /posts/101
 * answers 404), so those are only updated locally.
 */
export function useUpdatePost(userId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ post, input }: { post: Post; input: PostInput }) => {
      if (!post.isLocal) await updatePost(post.id, input)
      return { ...post, ...input }
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<Post[]>(postsQueryKey(userId), (posts = []) =>
        posts.map((post) => (post.id === updated.id ? updated : post)),
      )
    },
  })
}

/** DELETEs a post (server posts only, same reason as above) and drops it from the cache. */
export function useDeletePost(userId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (post: Post) => {
      if (!post.isLocal) await deletePost(post.id)
      return post
    },
    onSuccess: (deleted) => {
      queryClient.setQueryData<Post[]>(postsQueryKey(userId), (posts = []) =>
        posts.filter((post) => post.id !== deleted.id),
      )
    },
  })
}
