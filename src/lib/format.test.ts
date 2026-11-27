import { nameFromEmail, plural, resultCount } from './format'

test('plural and resultCount keep counters grammatical', () => {
  expect(plural(1, 'post')).toBe('1 post')
  expect(plural(3, 'post')).toBe('3 posts')
  expect(resultCount(1, 10, 'user', true)).toBe('1 of 10 users')
  expect(resultCount(10, 10, 'user', false)).toBe('10 users')
})

test('nameFromEmail turns the local part into a display name', () => {
  expect(nameFromEmail('Jenifer_Lowe@reuben.ca')).toBe('Jenifer Lowe')
  expect(nameFromEmail('Eliseo@gardner.biz')).toBe('Eliseo')
  expect(nameFromEmail('mary.ann-smith@x.com')).toBe('Mary Ann Smith')
})
