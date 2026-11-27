import type { Post } from '../../api/types'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useComments } from '../../hooks/useComments'

/**
 * Comments under a post. Posts created in this session can't have comments
 * on the server, so no request is made for them.
 */
export function PostComments({ post }: { post: Post }) {
  const { data, isPending, isError, error, refetch, isFetching } = useComments(
    post.id,
    !post.isLocal,
  )

  if (post.isLocal) return <p className="text-sm text-slate-500">No comments yet.</p>

  if (isPending) {
    return (
      <div role="status" aria-label="Loading comments" className="space-y-4">
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-3 w-full" />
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

  if (data.length === 0) return <p className="text-sm text-slate-500">No comments yet.</p>

  return (
    <ul aria-label="Comments" className="space-y-4">
      {data.map((comment) => (
        <li key={comment.id} className="animate-fade-in text-sm">
          <p className="font-medium break-words text-slate-800 first-letter:uppercase dark:text-slate-200">
            {comment.name}
          </p>
          <p className="text-xs break-all text-slate-500 dark:text-slate-400">
            {comment.email.toLowerCase()}
          </p>
          <p className="mt-1 break-words whitespace-pre-line text-slate-600 first-letter:uppercase dark:text-slate-300">
            {comment.body}
          </p>
        </li>
      ))}
    </ul>
  )
}
