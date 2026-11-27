import { highlight, matchFields, normalize, tokenize, type SearchField } from './search'

interface Item {
  name: string
  city: string
}
const fields: SearchField<Item>[] = [
  { label: 'name', get: (i) => i.name },
  { label: 'city', get: (i) => i.city },
]
const jose: Item = { name: 'José Martínez', city: 'Málaga' }

describe('search', () => {
  test('normalize ignores case and accents', () => {
    expect(normalize('José MARTÍNEZ')).toBe('jose martinez')
    expect(tokenize('  José   málaga ')).toEqual(['jose', 'malaga'])
  })

  test('matchFields requires every token and reports which fields matched', () => {
    expect(matchFields(jose, fields, tokenize('jose malaga'))).toEqual(['name', 'city'])
    expect(matchFields(jose, fields, tokenize('MALAGA'))).toEqual(['city'])
    expect(matchFields(jose, fields, tokenize('jose madrid'))).toBeNull()
    expect(matchFields(jose, fields, [])).toEqual([])
  })

  test('highlight marks matches on the original (accented) text', () => {
    expect(highlight('José Martínez', tokenize('martinez'))).toEqual([
      { text: 'José ', match: false },
      { text: 'Martínez', match: true },
    ])
    expect(highlight('abc', [])).toEqual([{ text: 'abc', match: false }])
  })

  test('highlight stays aligned after emoji (surrogate pairs)', () => {
    expect(highlight('a😀b café', tokenize('b cafe'))).toEqual([
      { text: 'a😀', match: false },
      { text: 'b', match: true },
      { text: ' ', match: false },
      { text: 'café', match: true },
    ])
  })
})
