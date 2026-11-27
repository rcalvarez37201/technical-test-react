/** "1 post", "3 posts" — keeps counters grammatical. */
export function plural(count: number, singular: string, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

/** "3 users" or, while filtering, "1 of 10 users". */
export function resultCount(shown: number, total: number, noun: string, filtering: boolean) {
  return filtering ? `${shown} of ${plural(total, noun)}` : plural(total, noun)
}
