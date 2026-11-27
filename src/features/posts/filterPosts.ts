import type { Post } from '../../api/types'
import { matchFields, type SearchField } from '../../lib/search'

const postSearchFields: SearchField<Post>[] = [
  { label: 'título', get: (p) => p.title },
  { label: 'texto', get: (p) => p.body },
]

export type PostSort = 'newest' | 'oldest'

/**
 * The API has no dates, so ids stand in for chronology. Posts created in this session
 * get ids above any server id, so they come first when sorting by newest.
 */
export function filterPosts(posts: Post[], tokens: string[], sort: PostSort): Post[] {
  const direction = sort === 'newest' ? -1 : 1
  return posts
    .filter((post) => matchFields(post, postSearchFields, tokens) !== null)
    .sort((a, b) => direction * (a.id - b.id))
}
