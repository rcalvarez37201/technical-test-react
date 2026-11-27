import { ArrowDownWideNarrow, ArrowUpNarrowWide, FileText, Plus, SearchX } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { Post, User } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { Modal } from '../../components/ui/Modal'
import { SearchInput } from '../../components/ui/SearchInput'
import { Skeleton } from '../../components/ui/Skeleton'
import { useCreatePost, useDeletePost, useUpdatePost } from '../../hooks/usePostMutations'
import { usePosts } from '../../hooks/usePosts'
import { plural, resultCount } from '../../lib/format'
import { tokenize } from '../../lib/search'
import { filterPosts, type PostSort } from './filterPosts'
import { PostForm } from './PostForm'
import { PostItem } from './PostItem'

/** Posts of the selected user: search, sort, and modals to create, edit and delete them. */
export function UserPosts({ user }: { user: User }) {
  const { data: posts, isPending, isError, error, refetch, isFetching } = usePosts(user.id)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<PostSort>('newest')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Post | null>(null)
  const [deleting, setDeleting] = useState<Post | null>(null)
  const createPost = useCreatePost(user.id)
  const updatePost = useUpdatePost(user.id)
  const deletePost = useDeletePost(user.id)

  const headingRef = useRef<HTMLHeadingElement>(null)

  const tokens = useMemo(() => tokenize(query), [query])
  const visible = useMemo(() => filterPosts(posts ?? [], tokens, sort), [posts, tokens, sort])

  return (
    <section aria-labelledby="posts-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            ref={headingRef}
            id="posts-heading"
            tabIndex={-1}
            className="text-lg font-semibold outline-none"
          >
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

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        dismissible={!updatePost.isPending}
        title="Edit post"
      >
        {editing && (
          <PostForm
            initialValues={{ title: editing.title, body: editing.body }}
            submitLabel="Save changes"
            submittingLabel="Saving…"
            onCancel={() => setEditing(null)}
            onSubmit={async (values) => {
              try {
                await updatePost.mutateAsync({ post: editing, input: values })
              } catch (error) {
                toast.error("Couldn't save the changes", { description: (error as Error).message })
                throw error
              }
              toast.success('Post updated', { description: values.title })
              setEditing(null)
            }}
          />
        )}
      </Modal>

      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        dismissible={!deletePost.isPending}
        title="Delete post?"
        finalFocusRef={headingRef} // the opener (this post's Delete button) is gone afterwards
        description="It will be removed from the list. This can't be undone."
      >
        {deleting && (
          <div className="space-y-5">
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium break-words first-letter:uppercase dark:bg-slate-950/40">
              {deleting.title}
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="ghost"
                onClick={() => setDeleting(null)}
                disabled={deletePost.isPending}
                data-autofocus // safest default: Enter cancels instead of deleting
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                loading={deletePost.isPending}
                loadingText="Deleting…"
                onClick={async () => {
                  try {
                    await deletePost.mutateAsync(deleting)
                  } catch (error) {
                    toast.error("Couldn't delete the post", {
                      description: (error as Error).message,
                    })
                    return
                  }
                  toast.success('Post deleted', { description: deleting.title })
                  setDeleting(null)
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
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
          // Includes the visible text (WCAG 2.5.3) plus what a click does.
          aria-label={
            sort === 'newest'
              ? 'Newest first, sort oldest first'
              : 'Oldest first, sort newest first'
          }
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
              <PostItem post={post} tokens={tokens} onEdit={setEditing} onDelete={setDeleting} />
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
