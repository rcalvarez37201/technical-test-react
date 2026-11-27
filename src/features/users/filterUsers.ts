import type { User } from '../../api/types'
import { matchFields, type SearchField } from '../../lib/search'

/** Every user field that is searchable, in the order they are reported. */
export const userSearchFields: SearchField<User>[] = [
  { label: 'name', get: (u) => u.name },
  { label: 'username', get: (u) => u.username },
  { label: 'company', get: (u) => u.company.name },
  { label: 'email', get: (u) => u.email },
  { label: 'city', get: (u) => u.address.city },
  { label: 'phone', get: (u) => u.phone },
  { label: 'website', get: (u) => u.website },
]

/** Fields already shown in each list row, so a match there needs no extra hint. */
const VISIBLE_FIELDS = new Set(['name', 'username', 'company'])

export type UserSort = 'name-asc' | 'name-desc'

export interface UserMatch {
  user: User
  /** First matched field that isn't visible in the row, so users can see why it matched. */
  hint?: { label: string; value: string }
}

const collator = new Intl.Collator('en', { sensitivity: 'base' })

/** Filters users by the search tokens and sorts them by name. */
export function filterUsers(users: User[], tokens: string[], sort: UserSort): UserMatch[] {
  const result: UserMatch[] = []
  for (const user of users) {
    const matched = matchFields(user, userSearchFields, tokens)
    if (!matched) continue
    const hidden = matched.find((label) => !VISIBLE_FIELDS.has(label))
    const field = userSearchFields.find((f) => f.label === hidden)
    result.push({ user, hint: field && { label: field.label, value: field.get(user) } })
  }
  const direction = sort === 'name-asc' ? 1 : -1
  return result.sort((a, b) => direction * collator.compare(a.user.name, b.user.name))
}
