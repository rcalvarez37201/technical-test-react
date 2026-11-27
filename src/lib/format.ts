/** "1 post", "3 posts" — keeps counters grammatical. */
export function plural(count: number, singular: string, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

/** "3 users" or, while filtering, "1 of 10 users". */
export function resultCount(shown: number, total: number, noun: string, filtering: boolean) {
  return filtering ? `${shown} of ${plural(total, noun)}` : plural(total, noun)
}

/**
 * JSONPlaceholder comments only identify their author by email, so derive a
 * readable display name from it: "Jenifer_Lowe@reuben.ca" -> "Jenifer Lowe".
 */
export function nameFromEmail(email: string) {
  const local = email.split('@')[0] ?? ''
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}
