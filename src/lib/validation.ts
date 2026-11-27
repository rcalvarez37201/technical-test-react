import type { PostInput } from '../api/types'

/** Maximum lengths, counted after trimming. */
export const POST_LIMITS = { title: 120, body: 2000 } as const

export type PostErrors = Partial<Record<keyof PostInput, string>>

/**
 * Validates the post form. Both fields are required and whitespace-only input
 * doesn't count. Kept as a pure function (no form library) so it is trivial to
 * unit test and to reuse for both creating and editing.
 */
export function validatePost(values: PostInput): PostErrors {
  const errors: PostErrors = {}
  const title = values.title.trim()
  const body = values.body.trim()

  if (!title) errors.title = 'Title is required.'
  else if (title.length > POST_LIMITS.title)
    errors.title = `Title must be ${POST_LIMITS.title} characters or fewer.`

  if (!body) errors.body = 'Body is required.'
  else if (body.length > POST_LIMITS.body)
    errors.body = `Body must be ${POST_LIMITS.body} characters or fewer.`

  return errors
}

/** Trims both fields before sending them to the API. */
export function normalizePost(values: PostInput): PostInput {
  return { title: values.title.trim(), body: values.body.trim() }
}
