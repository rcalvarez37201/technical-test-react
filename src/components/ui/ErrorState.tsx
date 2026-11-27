import { CircleAlert, RotateCw } from 'lucide-react'
import { Button } from './Button'

interface ErrorStateProps {
  title: string
  message?: string
  onRetry?: () => void
  /** Shows the retry button in its loading state while the refetch is in flight. */
  retrying?: boolean
}

/** Visible, announced (role="alert") error block with an optional retry action. */
export function ErrorState({ title, message, onRetry, retrying = false }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex animate-fade-in flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center dark:border-red-900/60 dark:bg-red-950/30"
    >
      <CircleAlert aria-hidden="true" className="size-8 text-red-500" />
      <div className="space-y-1">
        <p className="font-semibold text-red-900 dark:text-red-200">{title}</p>
        {message && <p className="text-sm text-red-700 dark:text-red-300/80">{message}</p>}
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          onClick={onRetry}
          loading={retrying}
          loadingText="Retrying…"
          icon={<RotateCw aria-hidden="true" className="size-4" />}
        >
          Try again
        </Button>
      )}
    </div>
  )
}
