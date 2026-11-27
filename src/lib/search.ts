/** Lowercases and strips diacritics so "José" matches "jose". */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function tokenize(query: string): string[] {
  return normalize(query).split(/\s+/).filter(Boolean)
}

export interface SearchField<T> {
  label: string
  get: (item: T) => string
}

/**
 * Every token of the query must appear in at least one field (AND across tokens,
 * OR across fields), so "leanne gwen" finds Leanne Graham from Gwenborough.
 * Returns the labels of the fields that matched, or null when the item doesn't match.
 */
export function matchFields<T>(
  item: T,
  fields: readonly SearchField<T>[],
  tokens: readonly string[],
): string[] | null {
  if (tokens.length === 0) return []
  const values = fields.map((field) => normalize(field.get(item)))
  const matched = new Set<string>()
  for (const token of tokens) {
    let found = false
    values.forEach((value, index) => {
      if (value.includes(token)) {
        found = true
        matched.add(fields[index]!.label)
      }
    })
    if (!found) return null
  }
  return fields.map((field) => field.label).filter((label) => matched.has(label))
}

export interface TextChunk {
  text: string
  match: boolean
}

/** Splits `text` into chunks flagging the parts that match any token, accent-insensitively. */
export function highlight(text: string, tokens: readonly string[]): TextChunk[] {
  if (tokens.length === 0 || text === '') return [{ text, match: false }]

  // Build the normalized string while remembering which original char each normalized char came from.
  let normalized = ''
  const origin: number[] = []
  // One entry per UTF-16 unit (not per code point), so indexes stay aligned after emoji.
  Array.from(text).reduce((offset, char) => {
    const n = normalize(char)
    normalized += n
    for (let k = 0; k < n.length; k++) origin.push(offset)
    return offset + char.length
  }, 0)

  const marked = new Array<boolean>(text.length).fill(false)
  for (const token of tokens) {
    let from = normalized.indexOf(token)
    while (from !== -1) {
      const start = origin[from]!
      const last = origin[from + token.length - 1]!
      const end = last + (text.codePointAt(last)! > 0xffff ? 2 : 1)
      marked.fill(true, start, end)
      from = normalized.indexOf(token, from + 1)
    }
  }

  const chunks: TextChunk[] = []
  for (let i = 0; i < text.length; i++) {
    const match = marked[i]!
    const previous = chunks.at(-1)
    if (previous && previous.match === match) previous.text += text[i]
    else chunks.push({ text: text[i]!, match })
  }
  return chunks
}
