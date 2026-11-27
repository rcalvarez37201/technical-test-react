import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  /** While false (e.g. a request in flight) Escape, backdrop clicks and the close button are ignored. */
  dismissible?: boolean
  /** Where focus goes on close if the element that opened the modal no longer exists. */
  finalFocusRef?: RefObject<HTMLElement | null>
  children: ReactNode
}

/**
 * Portal-based instead of a native <dialog>: showModal() puts the dialog in the top layer,
 * which would hide the toasts behind its backdrop. The app root is made `inert` instead,
 * which keeps focus inside the modal and hides the page from assistive tech.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  dismissible = true,
  finalFocusRef,
  children,
}: ModalProps) {
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const dismissibleRef = useRef(dismissible)
  const onCloseRef = useRef(onClose)

  // Latest props in refs, so the open/close effect below only re-runs when `open` changes.
  useEffect(() => {
    dismissibleRef.current = dismissible
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const root = document.getElementById('root')
    const previousOverflow = document.body.style.overflow

    root?.setAttribute('inert', '')
    document.body.style.overflow = 'hidden'
    // Focus the field marked with data-autofocus, or the panel itself as a fallback.
    const panel = panelRef.current
    const initial = panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel
    initial?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && dismissibleRef.current) {
        onCloseRef.current()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    // Undo everything and give focus back to whatever opened the modal.
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      root?.removeAttribute('inert')
      document.body.style.overflow = previousOverflow
      if (previouslyFocused?.isConnected) previouslyFocused.focus()
      // Reading the ref at close time is the point: it targets whatever exists by then.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      else finalFocusRef?.current?.focus()
    }
  }, [open, finalFocusRef])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        aria-hidden="true"
        className="absolute inset-0 animate-fade-in bg-slate-950/50 backdrop-blur-[2px]"
        onClick={() => dismissible && onClose()}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className="relative flex max-h-[calc(92dvh-var(--inset-top))] w-full animate-modal-in flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl ring-1 ring-slate-900/5 outline-none sm:max-w-lg sm:rounded-2xl dark:bg-slate-900 dark:ring-white/10"
      >
        <div className="flex items-start gap-3 border-b border-slate-100 px-5 pt-5 pb-4 dark:border-slate-800">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            disabled={!dismissible}
            className="-mt-1 -mr-1 grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40 dark:hover:bg-slate-800"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 pb-[calc(1.25rem+var(--inset-bottom))]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}
