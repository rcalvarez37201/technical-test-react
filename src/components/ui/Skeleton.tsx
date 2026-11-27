import clsx from 'clsx'

/**
 * Pulsing placeholder block. Skeletons mirror the shape of the content they
 * stand for, so the layout doesn't jump when data arrives. Hidden from assistive
 * tech: the surrounding container announces the loading state instead.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={clsx('animate-pulse rounded-md bg-slate-200/80 dark:bg-slate-800', className)}
    />
  )
}
