import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { API_URL } from '../api/client'
import type { Post } from '../api/types'
import { commentsByPost, postsByUser, users } from './fixtures'

export const handlers = [
  http.get(`${API_URL}/users`, () => HttpResponse.json(users)),
  http.get(`${API_URL}/users/:id/posts`, ({ params }) =>
    HttpResponse.json(postsByUser[Number(params.id)] ?? []),
  ),
  http.get(`${API_URL}/posts/:id/comments`, ({ params }) =>
    HttpResponse.json(commentsByPost[Number(params.id)] ?? []),
  ),
  // Mirrors the real API: every created post comes back with id 101.
  http.post(`${API_URL}/posts`, async ({ request }) => {
    const body = (await request.json()) as Omit<Post, 'id'>
    return HttpResponse.json({ ...body, id: 101 }, { status: 201 })
  }),
  http.patch(`${API_URL}/posts/:id`, async ({ params, request }) => {
    const body = (await request.json()) as Partial<Post>
    return HttpResponse.json({ ...body, id: Number(params.id) })
  }),
  http.delete(`${API_URL}/posts/:id`, () => HttpResponse.json({})),
]

export const server = setupServer(...handlers)
