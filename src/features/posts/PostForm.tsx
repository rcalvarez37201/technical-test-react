import clsx from 'clsx'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { PostInput } from '../../api/types'
import { Button } from '../../components/ui/Button'
import { POST_LIMITS, normalizePost, validatePost } from '../../lib/validation'

interface PostFormProps {
  /** Rejecting keeps the form open with the user's input intact. */
  onSubmit: (values: PostInput) => Promise<unknown>
  onCancel: () => void
  initialValues?: PostInput
  submitLabel: string
  submittingLabel: string
}

type Field = keyof PostInput

/**
 * Create/edit form for a post. Validation runs on every render (it's cheap),
 * but errors only show once a field has been left or the form was submitted,
 * so users aren't scolded while typing for the first time.
 */
export function PostForm({
  onSubmit,
  onCancel,
  initialValues = { title: '', body: '' },
  submitLabel,
  submittingLabel,
}: PostFormProps) {
  const id = useId()
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState<Record<Field, boolean>>({ title: false, body: false })
  const [submitting, setSubmitting] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const submitRef = useRef<HTMLButtonElement>(null)
  const [failures, setFailures] = useState(0)

  // While submitting, the fieldset and button are disabled, so focus drops to <body>.
  // If the request fails, put it back on the submit button so the user can simply retry.
  useEffect(() => {
    if (failures > 0) submitRef.current?.focus()
  }, [failures])

  const errors = validatePost(values)
  // Errors appear once a field is left or on submit, never while typing for the first time.
  const visibleError = (field: Field) => (touched[field] ? errors[field] : undefined)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setTouched({ title: true, body: true })
    if (errors.title) return titleRef.current?.focus()
    if (errors.body) return bodyRef.current?.focus()

    setSubmitting(true)
    try {
      await onSubmit(normalizePost(values))
      setSubmitting(false)
    } catch {
      // The caller reports the error; keep the input so nothing is lost.
      setSubmitting(false)
      setFailures((n) => n + 1)
    }
  }

  const fieldClass = (invalid: boolean) =>
    clsx(
      'w-full rounded-xl border-0 bg-white px-3 py-2.5 text-sm shadow-sm ring-1 transition-shadow ring-inset placeholder:text-slate-400 focus:ring-2 focus:outline-none disabled:opacity-60 dark:bg-slate-950',
      invalid
        ? 'ring-red-400 focus:ring-red-500 dark:ring-red-500/70'
        : 'ring-slate-200 focus:ring-brand-500 dark:ring-slate-700',
    )

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      {/* Disabling the fieldset locks every field while the request is in flight. */}
      <fieldset disabled={submitting} className="space-y-4">
        <FieldShell
          id={`${id}-title`}
          label="Title"
          error={visibleError('title')}
          length={values.title.trim().length}
          max={POST_LIMITS.title}
        >
          <input
            ref={titleRef}
            id={`${id}-title`}
            data-autofocus
            value={values.title}
            onChange={(event) => setValues({ ...values, title: event.target.value })}
            onBlur={() => setTouched((t) => ({ ...t, title: true }))}
            aria-required="true"
            aria-invalid={Boolean(visibleError('title'))}
            aria-describedby={describedBy(`${id}-title`, visibleError('title'))}
            placeholder="A short, clear title"
            className={fieldClass(Boolean(visibleError('title')))}
          />
        </FieldShell>

        <FieldShell
          id={`${id}-body`}
          label="Body"
          error={visibleError('body')}
          length={values.body.trim().length}
          max={POST_LIMITS.body}
        >
          <textarea
            ref={bodyRef}
            id={`${id}-body`}
            rows={5}
            value={values.body}
            onChange={(event) => setValues({ ...values, body: event.target.value })}
            onBlur={() => setTouched((t) => ({ ...t, body: true }))}
            aria-required="true"
            aria-invalid={Boolean(visibleError('body'))}
            aria-describedby={describedBy(`${id}-body`, visibleError('body'))}
            placeholder="What do you want to share?"
            className={clsx(fieldClass(Boolean(visibleError('body'))), 'resize-y')}
          />
        </FieldShell>
      </fieldset>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button ref={submitRef} type="submit" loading={submitting} loadingText={submittingLabel}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

/** The length limit is always described; the error only once it's visible. */
function describedBy(fieldId: string, error: string | undefined) {
  return error ? `${fieldId}-error ${fieldId}-limit` : `${fieldId}-limit`
}

/** Label with a required marker and a character counter, the control, and its error message. */
function FieldShell({
  id,
  label,
  error,
  length,
  max,
  children,
}: {
  id: string
  label: string
  error?: string
  length: number
  max: number
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}{' '}
          <span aria-hidden="true" className="text-red-500">
            *
          </span>
        </label>
        <span
          className={clsx(
            'text-xs tabular-nums',
            length > max ? 'text-red-600 dark:text-red-400' : 'text-slate-400',
          )}
        >
          <span aria-hidden="true">
            {length}/{max}
          </span>
          <span id={`${id}-limit`} className="sr-only">
            Up to {max} characters.
          </span>
        </span>
      </div>
      {children}
      {/* No role="alert": focus moves to the first invalid field, which already reads its error. */}
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
