import type { PostInput } from '../api/types'

export const POST_LIMITS = { title: 120, body: 2000 } as const

export type PostErrors = Partial<Record<keyof PostInput, string>>

/** Both fields are required; whitespace-only doesn't count. */
export function validatePost(values: PostInput): PostErrors {
  const errors: PostErrors = {}
  const title = values.title.trim()
  const body = values.body.trim()

  if (!title) errors.title = 'El título es obligatorio.'
  else if (title.length > POST_LIMITS.title)
    errors.title = `El título no puede superar los ${POST_LIMITS.title} caracteres.`

  if (!body) errors.body = 'El texto es obligatorio.'
  else if (body.length > POST_LIMITS.body)
    errors.body = `El texto no puede superar los ${POST_LIMITS.body} caracteres.`

  return errors
}

export function normalizePost(values: PostInput): PostInput {
  return { title: values.title.trim(), body: values.body.trim() }
}
