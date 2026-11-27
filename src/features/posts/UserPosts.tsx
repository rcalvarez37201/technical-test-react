import { ArrowDownWideNarrow, ArrowUpNarrowWide, FileText, Plus, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { User } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { Modal } from '../../components/ui/Modal'
import { SearchInput } from '../../components/ui/SearchInput'
import { Skeleton } from '../../components/ui/Skeleton'
import { useCreatePost } from '../../hooks/usePostMutations'
import { usePosts } from '../../hooks/usePosts'
import { plural, resultCount } from '../../lib/format'
import { tokenize } from '../../lib/search'
import { filterPosts, type PostSort } from './filterPosts'
import { PostForm } from './PostForm'
import { PostItem } from './PostItem'

/** Posts of the selected user: search, sort and a modal to create new ones. */
export function UserPosts({ user }: { user: User }) {
  const { data: posts, isPending, isError, error, refetch, isFetching } = usePosts(user.id)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<PostSort>('newest')
  const [creating, setCreating] = useState(false)
  const createPost = useCreatePost(user.id)

  const tokens = useMemo(() => tokenize(query), [query])
  const visible = useMemo(() => filterPosts(posts ?? [], tokens, sort), [posts, tokens, sort])

  return (
    <section aria-labelledby="posts-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="posts-heading" className="text-lg font-semibold">
            Posts
          </h2>
          {posts && (
            <p role="status" className="text-sm text-slate-500 dark:text-slate-400">
              {resultCount(visible.length, posts.length, 'post', tokens.length > 0)}
            </p>
          )}
        </div>
        <Button
          onClick={() => setCreating(true)}
          disabled={!posts}
          icon={<Plus aria-hidden="true" className="size-4" />}
        >
          New post
        </Button>
      </div>

      {/* Can't be dismissed mid-request, so a pending POST is never left orphaned. */}
      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        dismissible={!createPost.isPending}
        title="New post"
        description={`It will be published as ${user.name}.`}
      >
        <PostForm
          submitLabel="Publish"
          submittingLabel="Publishing…"
          onCancel={() => setCreating(false)}
          onSubmit={async (values) => {
            try {
              await createPost.mutateAsync(values)
            } catch (error) {
              toast.error("Couldn't publish the post", { description: (error as Error).message })
              throw error // tells the form to stay open with the input intact
            }
            toast.success('Post published', { description: values.title })
            setCreating(false)
            // Make sure the new post is visible: no active filter hiding it, newest first.
            setQuery('')
            setSort('newest')
          }}
        />
      </Modal>

      <div className="flex gap-2">
        <div className="flex-1">
          <SearchInput
            label="Search posts"
            placeholder="Search title or body…"
            value={query}
            onChange={setQuery}
          />
        </div>
        <Button
          variant="secondary"
          onClick={() => setSort(sort === 'newest' ? 'oldest' : 'newest')}
          aria-label={sort === 'newest' ? 'Sort: oldest first' : 'Sort: newest first'}
          icon={
            sort === 'newest' ? (
              <ArrowDownWideNarrow aria-hidden="true" className="size-4" />
            ) : (
              <ArrowUpNarrowWide aria-hidden="true" className="size-4" />
            )
          }
        >
          <span className="hidden sm:inline">{sort === 'newest' ? 'Newest' : 'Oldest'}</span>
        </Button>
      </div>

      {isPending ? (
        <PostsSkeleton />
      ) : isError ? (
        <ErrorState
          title="Couldn't load posts"
          message={error.message}
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<FileText aria-hidden="true" className="size-6" />}
          title="No posts yet"
          description={`${user.name} hasn't published anything.`}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<SearchX aria-hidden="true" className="size-6" />}
          title="No posts match"
          description={`Nothing found for “${query.trim()}” in ${plural(posts.length, 'post')}.`}
          action={
            <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      ) : (
        <ul aria-label={`Posts by ${user.name}`} className="space-y-3">
          {visible.map((post) => (
            <li key={post.id}>
              <PostItem post={post} tokens={tokens} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function PostsSkeleton() {
  return (
    <div role="status" aria-label="Loading posts" className="space-y-3">
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/50"
        >
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-11/12" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ))}
    </div>
  )
}
