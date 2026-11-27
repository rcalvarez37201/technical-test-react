import { highlight } from '../../lib/search'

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
