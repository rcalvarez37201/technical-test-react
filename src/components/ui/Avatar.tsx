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

const sizes = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
}

/** "Mrs. Dennis Schulist" -> "DS" */
function initials(name: string) {
  const words = name.replace(/^(mrs?|ms|dr)\.\s+/i, '').split(/\s+/)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

/** Small stable hash so string seeds (e.g. an email) always get the same color. */
function colorIndex(seed: number | string) {
  if (typeof seed === 'number') return seed % palette.length
  let hash = 0
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash % palette.length
}

interface AvatarProps {
  /** Anything that identifies the person (user id, email); it picks the color. */
  seed: number | string
  name: string
  size?: keyof typeof sizes
}

/** Initials avatar with a color derived from `seed`, so it is stable across renders. */
export function Avatar({ seed, name, size = 'md' }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'grid shrink-0 place-items-center rounded-full font-semibold',
        palette[colorIndex(seed)],
        sizes[size],
      )}
    >
      {initials(name)}
    </span>
  )
}
