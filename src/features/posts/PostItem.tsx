import { ChevronDown, MessageSquare, Pencil, Trash2 } from 'lucide-react'
import { useId, useState } from 'react'
import type { Post } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { Highlight } from '../../components/ui/Highlight'
import { PostComments } from './PostComments'

interface PostItemProps {
  post: Post
  /** Current search tokens, used to highlight matches in the title and body. */
  tokens: readonly string[]
  onEdit: (post: Post) => void
  onDelete: (post: Post) => void
}

/** A single post card with edit/delete actions and expandable comments. */
export function PostItem({ post, tokens, onEdit, onDelete }: PostItemProps) {
  const [showComments, setShowComments] = useState(false)
  const id = useId()
  const commentsId = `${id}-comments`
  const titleId = `${id}-title`

  return (
    <article
      aria-labelledby={titleId}
      className="animate-fade-in rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900/50"
    >
      <div className="flex items-start gap-3">
        {/* The API's lorem ipsum is all lowercase; capitalize the first letter for display only. */}
        <h3
          id={titleId}
          className="min-w-0 flex-1 font-semibold break-words first-letter:uppercase"
        >
          <Highlight text={post.title} tokens={tokens} />
        </h3>
        {post.isLocal && (
          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            New
          </span>
        )}
      </div>
      <p className="mt-2 text-sm leading-relaxed break-words whitespace-pre-line text-slate-600 first-letter:uppercase dark:text-slate-300">
        <Highlight text={post.body} tokens={tokens} />
      </p>

      <div className="mt-4 flex items-center gap-1 border-t border-slate-100 pt-3 dark:border-slate-800">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2.5"
          aria-expanded={showComments}
          aria-controls={commentsId}
          onClick={() => setShowComments(!showComments)}
          icon={<MessageSquare aria-hidden="true" className="size-4" />}
        >
          {showComments ? 'Hide comments' : 'Comments'}
          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${showComments ? 'rotate-180' : ''}`}
          />
        </Button>
        <div className="ml-auto flex gap-1">
          {/* Icon-only on mobile; the accessible name keeps the post title for context. */}
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Edit post: ${post.title}`}
            onClick={() => onEdit(post)}
            icon={<Pencil aria-hidden="true" className="size-4" />}
          >
            <span className="hidden sm:inline">Edit</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/40 dark:hover:text-red-300"
            aria-label={`Delete post: ${post.title}`}
            onClick={() => onDelete(post)}
            icon={<Trash2 aria-hidden="true" className="size-4" />}
          >
            <span className="hidden sm:inline">Delete</span>
          </Button>
        </div>
      </div>

      {/* Always rendered so aria-controls points at a real element; comments mount on expand. */}
      <div
        id={commentsId}
        hidden={!showComments}
        className="mt-3 border-t border-slate-100 pt-4 dark:border-slate-800"
      >
        {showComments && <PostComments post={post} />}
      </div>
    </article>
  )
}
