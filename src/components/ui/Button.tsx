import clsx from 'clsx'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Spinner } from './Spinner'

type Variant =
  'primary' | 'secondary' | 'ghost' | 'danger' | 'soft-brand' | 'soft-info' | 'soft-danger'
type Size = 'sm' | 'md'

interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: Variant
  size?: Size
  /** Shows a spinner, swaps the label for `loadingText` and blocks further clicks. */
  loading?: boolean
  loadingText?: string
  icon?: ReactNode
}

const variants: Record<Variant, string> = {
  primary:
    'bg-brand-600 text-white shadow-sm hover:bg-brand-700 disabled:bg-brand-600/60 dark:disabled:bg-brand-600/40',
  secondary:
    'bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 ring-inset hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-800',
  ghost:
    'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 disabled:bg-red-600/60',
  // Tinted secondary actions: color tells them apart at a glance without shouting.
  'soft-brand':
    'bg-brand-50 text-brand-700 hover:bg-brand-100 aria-expanded:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-100 dark:hover:bg-brand-500/20 dark:aria-expanded:bg-brand-500/25',
  'soft-info':
    'bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20',
  'soft-danger':
    'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-2.5 text-sm',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
}

/**
 * Shared button. `loading` covers the "waiting for the API" state: it disables
 * the button (no double submits), shows a spinner and sets aria-busy.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText,
  icon,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {loading && loadingText ? loadingText : children}
    </button>
  )
}
