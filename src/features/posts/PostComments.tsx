import { MessageSquareDashed } from 'lucide-react'
import type { Comment, Post } from '../../api/types'
import { Avatar } from '../../components/ui/Avatar'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useComments } from '../../hooks/useComments'
import { nameFromEmail, plural } from '../../lib/format'

/**
 * Comment thread under a post. Posts created in this session can't have
 * comments on the server, so no request is made for them.
 */
export function PostComments({ post }: { post: Post }) {
  const { data, isPending, isError, error, refetch, isFetching } = useComments(
    post.id,
    !post.isLocal,
  )

  if (post.isLocal) return <NoComments />

  if (isPending) {
    return (
      <div role="status" aria-label="Loading comments" className="space-y-4">
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="size-8 rounded-full" />
            <Skeleton className="h-20 flex-1 rounded-2xl rounded-tl-sm" />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <ErrorState
        title="Couldn't load comments"
        message={error.message}
        onRetry={() => void refetch()}
        retrying={isFetching}
      />
    )
  }

  if (data.length === 0) return <NoComments />

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {plural(data.length, 'comment')}
      </p>
      <ul aria-label="Comments" className="space-y-4">
        {data.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </ul>
    </div>
  )
}

/** Avatar plus a chat-style bubble: author, subject and body. */
function CommentItem({ comment }: { comment: Comment }) {
  const author = nameFromEmail(comment.email)
  const email = comment.email.toLowerCase()

  return (
    <li className="flex animate-fade-in gap-3">
      <Avatar seed={email} name={author} size="sm" />
      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{author}</p>
          <p className="min-w-0 truncate text-xs text-slate-500 dark:text-slate-400">{email}</p>
        </div>
        {/* The API's "name" is really the comment's subject line. */}
        <p className="mt-1.5 text-sm font-medium break-words text-slate-700 first-letter:uppercase dark:text-slate-200">
          {comment.name}
        </p>
        <p className="mt-1 text-sm leading-relaxed break-words whitespace-pre-line text-slate-600 first-letter:uppercase dark:text-slate-300">
          {comment.body}
        </p>
      </div>
    </li>
  )
}

function NoComments() {
  return (
    <p className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
      <MessageSquareDashed aria-hidden="true" className="size-4" />
      No comments yet.
    </p>
  )
}
