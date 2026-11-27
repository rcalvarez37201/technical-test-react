import clsx from 'clsx'

// Static class names so Tailwind can see them at build time.
const palette = [
  'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
]

/** "Mrs. Dennis Schulist" -> "DS" */
function initials(name: string) {
  const words = name.replace(/^(mrs?|ms|dr)\.\s+/i, '').split(/\s+/)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

/** Initials avatar; the color is derived from the user id, so it is stable across renders. */
export function Avatar({
  id,
  name,
  size = 'md',
}: {
  id: number
  name: string
  size?: 'md' | 'lg'
}) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'grid shrink-0 place-items-center rounded-full font-semibold',
        palette[id % palette.length],
        size === 'md' ? 'size-10 text-sm' : 'size-14 text-lg',
      )}
    >
      {initials(name)}
    </span>
  )
}
