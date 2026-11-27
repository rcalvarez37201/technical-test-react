import type { Post } from '../../api/types'
import { Highlight } from '../../components/ui/Highlight'

interface PostItemProps {
  post: Post
  /** Current search tokens, used to highlight matches in the title and body. */
  tokens: readonly string[]
}

/** A single post card. Posts created in this session get a "New" badge. */
export function PostItem({ post, tokens }: PostItemProps) {
  return (
    <article
      aria-labelledby={`post-${post.id}-title`}
      className="animate-fade-in rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900/50"
    >
      <div className="flex items-start gap-3">
        {/* The API's lorem ipsum is all lowercase; capitalize the first letter for display only. */}
        <h3
          id={`post-${post.id}-title`}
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
    </article>
  )
}
