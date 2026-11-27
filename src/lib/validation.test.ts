import { POST_LIMITS, normalizePost, validatePost } from './validation'

describe('validatePost', () => {
  test('requires title and body, ignoring surrounding whitespace', () => {
    expect(validatePost({ title: '', body: '   \n ' })).toEqual({
      title: 'El título es obligatorio.',
      body: 'El texto es obligatorio.',
    })
  })

  test('enforces maximum lengths after trimming', () => {
    const errors = validatePost({
      title: 'a'.repeat(POST_LIMITS.title + 1),
      body: `  ${'b'.repeat(POST_LIMITS.body)}  `,
    })
    expect(errors.title).toMatch(/no puede superar/)
    expect(errors.body).toBeUndefined()
  })

  test('accepts valid input and normalizes it', () => {
    expect(validatePost({ title: 'Hola', body: 'Mundo' })).toEqual({})
    expect(normalizePost({ title: '  Hola ', body: ' Mundo\n' })).toEqual({
      title: 'Hola',
      body: 'Mundo',
    })
  })
})
