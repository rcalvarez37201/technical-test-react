import { request } from './client'
import type { Comment, Post, PostInput } from './types'

export function getUserPosts(userId: number, signal?: AbortSignal) {
  return request<Post[]>(`/users/${userId}/posts`, { signal })
}

export function createPost(userId: number, input: PostInput) {
  return request<Post>('/posts', {
    method: 'POST',
    body: JSON.stringify({ ...input, userId }),
  })
}

export function updatePost(id: number, input: PostInput) {
  return request<Post>(`/posts/${id}`, { method: 'PATCH', body: JSON.stringify(input) })
}

export function deletePost(id: number) {
  return request<Record<string, never>>(`/posts/${id}`, { method: 'DELETE' })
}

export function getPostComments(postId: number, signal?: AbortSignal) {
  return request<Comment[]>(`/posts/${postId}/comments`, { signal })
}
