import { highlight } from '../../lib/search'

/** Renders `text` with the parts matching the search tokens wrapped in <mark>. */
export function Highlight({ text, tokens }: { text: string; tokens: readonly string[] }) {
  return highlight(text, tokens).map((chunk, index) =>
    chunk.match ? (
      <mark key={index} className="rounded-sm bg-amber-200/70 text-inherit dark:bg-amber-400/30">
        {chunk.text}
      </mark>
    ) : (
      chunk.text
    ),
  )
}
