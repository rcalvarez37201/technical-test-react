import { POST_LIMITS, normalizePost, validatePost } from './validation'

describe('validatePost', () => {
  test('requires title and body, ignoring surrounding whitespace', () => {
    expect(validatePost({ title: '', body: '   \n ' })).toEqual({
      title: 'Title is required.',
      body: 'Body is required.',
    })
  })

  test('enforces maximum lengths after trimming', () => {
    const errors = validatePost({
      title: 'a'.repeat(POST_LIMITS.title + 1),
      body: `  ${'b'.repeat(POST_LIMITS.body)}  `,
    })
    expect(errors.title).toMatch(/characters or fewer/)
    expect(errors.body).toBeUndefined()
  })

  test('accepts valid input and normalizes it', () => {
    expect(validatePost({ title: 'Hello', body: 'World' })).toEqual({})
    expect(normalizePost({ title: '  Hello ', body: ' World\n' })).toEqual({
      title: 'Hello',
      body: 'World',
    })
  })
})
