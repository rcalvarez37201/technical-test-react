import type { User } from '../../api/types'
import { matchFields, type SearchField } from '../../lib/search'

/** Fields always visible in the list item, so a match there needs no extra hint. */
const VISIBLE_FIELDS = new Set(['nombre', 'usuario', 'empresa'])

export const userSearchFields: SearchField<User>[] = [
  { label: 'nombre', get: (u) => u.name },
  { label: 'usuario', get: (u) => u.username },
  { label: 'empresa', get: (u) => u.company.name },
  { label: 'email', get: (u) => u.email },
  { label: 'ciudad', get: (u) => u.address.city },
  { label: 'teléfono', get: (u) => u.phone },
  { label: 'web', get: (u) => u.website },
]

export type UserSort = 'name-asc' | 'name-desc'

export interface UserMatch {
  user: User
  /** First matched field that isn't visible in the list item, to show where the match is. */
  hint?: { label: string; value: string }
}

const collator = new Intl.Collator('es', { sensitivity: 'base' })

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
